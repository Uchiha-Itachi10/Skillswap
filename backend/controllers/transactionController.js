const Transaction = require("../models/Transaction");
const Skill = require("../models/Skill");
const User = require("../models/User");

// @desc    Get all transactions for current user
// @route   GET /api/transactions
// @access  Private
exports.getTransactions = async (req, res, next) => {
  try {
    const { status, type, role, page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const query = {
      $or: [{ requester: userId }, { provider: userId }],
    };

    if (status) query.status = status;
    if (type) query.type = type;
    if (role === "requester") {
      delete query.$or;
      query.requester = userId;
    } else if (role === "provider") {
      delete query.$or;
      query.provider = userId;
    }

    const transactions = await Transaction.find(query)
      .populate("requester", "name email avatar")
      .populate("provider", "name email avatar")
      .populate("skill", "title category pricePerHour")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: transactions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private (participants only)
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("requester", "name email avatar")
      .populate("provider", "name email avatar")
      .populate("skill", "title category pricePerHour description");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // Only participants can view
    const userId = req.user._id.toString();
    if (
      transaction.requester._id.toString() !== userId &&
      transaction.provider._id.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this transaction",
      });
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a transaction (initiate skill exchange)
// @route   POST /api/transactions
// @access  Private
exports.createTransaction = async (req, res, next) => {
  try {
    const { skillId, duration, type, exchangeSkillOffered, scheduledDate, notes } = req.body;

    const skill = await Skill.findById(skillId).populate("owner");

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    if (!skill.isActive) {
      return res.status(400).json({
        success: false,
        message: "This skill listing is not currently active",
      });
    }

    // Can't book your own skill
    if (skill.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot book your own skill",
      });
    }

    const transactionData = {
      requester: req.user._id,
      provider: skill.owner._id,
      skill: skill._id,
      type: type || "paid",
      duration: duration || 1,
      scheduledDate,
      notes,
    };

    if (transactionData.type === "paid") {
      transactionData.amount = Math.round(skill.pricePerHour * duration * 100); // cents
      transactionData.paymentStatus = "pending";
    } else {
      transactionData.exchangeSkillOffered = exchangeSkillOffered || "";
      transactionData.paymentStatus = "not_required";
    }

    const transaction = await Transaction.create(transactionData);

    const populated = await Transaction.findById(transaction._id)
      .populate("requester", "name email avatar")
      .populate("provider", "name email avatar")
      .populate("skill", "title category pricePerHour");

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Update transaction status (accept/reject/complete/cancel)
// @route   PUT /api/transactions/:id
// @access  Private (participants only)
exports.updateTransaction = async (req, res, next) => {
  try {
    const { status, rating, review } = req.body;

    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    const userId = req.user._id.toString();
    const isRequester = transaction.requester.toString() === userId;
    const isProvider = transaction.provider.toString() === userId;

    if (!isRequester && !isProvider) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this transaction",
      });
    }

    // Status transition validation
    const validTransitions = {
      pending: ["accepted", "rejected", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["completed", "cancelled"],
    };

    if (status) {
      const allowed = validTransitions[transaction.status] || [];
      if (!allowed.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Cannot transition from '${transaction.status}' to '${status}'`,
        });
      }

      // Only provider can accept/reject
      if ((status === "accepted" || status === "rejected") && !isProvider) {
        return res.status(403).json({
          success: false,
          message: "Only the provider can accept or reject",
        });
      }

      transaction.status = status;
    }

    // Handle rating/review on completion
    if (rating) {
      if (isRequester) {
        transaction.rating.fromRequester = rating;
        if (review) transaction.review.fromRequester = review;
      } else {
        transaction.rating.fromProvider = rating;
        if (review) transaction.review.fromProvider = review;
      }

      // Update provider's average rating if requester left a rating
      if (isRequester && transaction.status === "completed") {
        const provider = await User.findById(transaction.provider);
        const newTotal = provider.rating * provider.reviewCount + rating;
        provider.reviewCount += 1;
        provider.rating = parseFloat((newTotal / provider.reviewCount).toFixed(2));
        await provider.save();
      }
    }

    await transaction.save();

    const populated = await Transaction.findById(transaction._id)
      .populate("requester", "name email avatar")
      .populate("provider", "name email avatar")
      .populate("skill", "title category pricePerHour");

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};
