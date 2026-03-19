const express = require("express");
const {
  createPaymentIntent,
  handleWebhook,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/create-intent", protect, createPaymentIntent);

// Webhook needs raw body – handled separately in server.js
router.post("/webhook", express.raw({ type: "application/json" }), handleWebhook);

module.exports = router;
