const stripe = require("../config/stripe");
const Transaction = require("../models/Transaction");

// @desc    Create a Stripe PaymentIntent
// @route   POST /api/payments/create-intent
// @access  Private
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { transactionId } = req.body;

    const transaction = await Transaction.findById(transactionId)
      .populate("skill", "title")
      .populate("provider", "name");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the requester can initiate payment",
      });
    }

    if (transaction.type !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment not required for exchange-only transactions",
      });
    }

    if (transaction.paymentStatus === "succeeded") {
      return res.status(400).json({
        success: false,
        message: "Payment already completed",
      });
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: transaction.amount, // already in cents
      currency: "usd",
      metadata: {
        transactionId: transaction._id.toString(),
        skillTitle: transaction.skill.title,
        providerName: transaction.provider.name,
      },
      description: `SkillSwap: ${transaction.skill.title} with ${transaction.provider.name}`,
    });

    // Store PaymentIntent ID on the transaction
    transaction.stripePaymentIntentId = paymentIntent.id;
    await transaction.save();

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount: transaction.amount,
        currency: "usd",
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Handle Stripe webhook events
// @route   POST /api/payments/webhook
// @access  Public (Stripe signature verified)
exports.handleWebhook = async (req, res, next) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body, // raw body
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  // Handle specific events
  switch (event.type) {
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object;
      const transactionId = paymentIntent.metadata.transactionId;

      if (transactionId) {
        await Transaction.findByIdAndUpdate(transactionId, {
          paymentStatus: "succeeded",
        });
        console.log(`Payment succeeded for transaction ${transactionId}`);
      }
      break;
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object;
      const transactionId = paymentIntent.metadata.transactionId;

      if (transactionId) {
        await Transaction.findByIdAndUpdate(transactionId, {
          paymentStatus: "failed",
        });
        console.log(`Payment failed for transaction ${transactionId}`);
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.status(200).json({ received: true });
};
