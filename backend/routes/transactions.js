const express = require("express");
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
} = require("../controllers/transactionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.route("/").get(protect, getTransactions).post(protect, createTransaction);
router.route("/:id").get(protect, getTransaction).put(protect, updateTransaction);

module.exports = router;
