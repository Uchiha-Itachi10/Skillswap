const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Skill title is required"],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: 2000,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Programming",
        "Design",
        "Marketing",
        "Music",
        "Language",
        "Fitness",
        "Cooking",
        "Photography",
        "Writing",
        "Finance",
        "Data Science",
        "Other",
      ],
    },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Intermediate",
    },
    pricePerHour: {
      type: Number,
      required: [true, "Price per hour is required"],
      min: 0,
    },
    isExchangeOnly: {
      type: Boolean,
      default: false,
    },
    exchangeSkills: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true }],
    availability: {
      type: String,
      enum: ["Weekdays", "Weekends", "Evenings", "Flexible"],
      default: "Flexible",
    },
    deliveryMode: {
      type: String,
      enum: ["Online", "In-Person", "Both"],
      default: "Online",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search
skillSchema.index({ title: "text", description: "text", tags: "text" });
skillSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model("Skill", skillSchema);
