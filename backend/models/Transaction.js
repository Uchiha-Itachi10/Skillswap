const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      required: true,
    },
    type: {
      type: String,
      enum: ["paid", "exchange"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    scheduledDate: {
      type: Date,
    },
    duration: {
      type: Number, // in hours
      required: true,
      min: 0.5,
    },
    amount: {
      type: Number, // total price in cents
      default: 0,
    },
    exchangeSkillOffered: {
      type: String,
      default: "",
    },
    stripePaymentIntentId: {
      type: String,
      default: "",
    },
    paymentStatus: {
      type: String,
      enum: ["not_required", "pending", "succeeded", "failed", "refunded"],
      default: "not_required",
    },
    rating: {
      fromRequester: { type: Number, min: 1, max: 5 },
      fromProvider: { type: Number, min: 1, max: 5 },
    },
    review: {
      fromRequester: { type: String, maxlength: 500 },
      fromProvider: { type: String, maxlength: 500 },
    },
    notes: {
      type: String,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ requester: 1, status: 1 });
transactionSchema.index({ provider: 1, status: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
