const router = require("express").Router();

const paymentController = require("../controllers/PaymentController");

// Create Razorpay order (Step 1)
router.post("/create-order", paymentController.createRazorPayOrder);

// Verify payment signature (Step 2)
router.post("/verify-payment", paymentController.verifyPayment);

// GET all transactions
router.get("/transactions", paymentController.getAllTransactions);

// UPDATE status
router.patch("/transactions/:id", paymentController.updateTransactionStatus);


module.exports = router;