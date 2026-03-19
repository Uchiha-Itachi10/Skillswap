"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import api from "../lib/api";
import toast from "react-hot-toast";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
);

function CheckoutForm({ onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/transactions`,
      },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message);
    } else if (paymentIntent?.status === "succeeded") {
      toast.success("Payment successful!");
      onSuccess?.();
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        type="submit"
        className="btn-primary w-full mt-4"
        disabled={!stripe || processing}
      >
        {processing ? "Processing..." : "Pay Now"}
      </button>
    </form>
  );
}

export default function StripeCheckout({ transactionId, onSuccess }) {
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);

  const initPayment = async () => {
    setLoading(true);
    try {
      const data = await api.createPaymentIntent(transactionId);
      setClientSecret(data.data.clientSecret);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!clientSecret) {
    return (
      <button
        className="btn-primary"
        onClick={initPayment}
        disabled={loading}
      >
        {loading ? "Setting up payment..." : "Pay with Stripe"}
      </button>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{ clientSecret, appearance: { theme: "stripe" } }}
    >
      <CheckoutForm onSuccess={onSuccess} />
    </Elements>
  );
}
