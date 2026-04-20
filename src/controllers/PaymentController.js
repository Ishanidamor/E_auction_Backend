const Razorpay = require("razorpay");
const crypto = require("crypto");
require("dotenv").config();

const Payment = require("../Model/PaymentModel");

// ✅ Use environment variables ONLY
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY,
    key_secret: process.env.RAZORPAY_SECRET,
});


// ---------------- CREATE ORDER ----------------
const createRazorPayOrder = async (req, res) => {
  try {
    let { amount } = req.body;

    console.log("RAW AMOUNT:", amount);

    amount = Number(amount);

    if (amount > 1000000) {
  return res.status(400).json({
    success: false,
    message: "Amount too large for Razorpay test mode",
  });
}

  const safeAmount = Math.floor(Number(amount));

if (safeAmount <= 0 || safeAmount > 1000000) {
  return res.status(400).json({
    success: false,
    message: "Invalid amount range",
  });
}

const options = {
  amount: safeAmount * 100,
  currency: "INR",
  receipt: "receipt_" + Date.now(),
};

    const order = await razorpay.orders.create(options);

    console.log("ORDER CREATED:", order.id);

    return res.json({ success: true, order });

  } catch (err) {
    console.log("RAZORPAY ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ---------------- VERIFY PAYMENT ----------------
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_SECRET)
            .update(body)
            .digest("hex");

        const isValid = expectedSignature === razorpay_signature;

        // ---------------- SUCCESS ----------------
        if (isValid) {
            await Payment.create({
                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                amount: req.body.amount || 0, // optional fallback
                currency: "INR",
                status: "success",
                paymentId: Date.now(), // safer than random
            });

            return res.status(200).json({
                success: true,
                message: "Payment Verified Successfully",
            });
        }

        // ---------------- FAILED ----------------
        await Payment.create({
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            amount: req.body.amount || 0,
            currency: "INR",
            status: "failed",
            paymentId: Date.now(),
        });

        return res.status(400).json({
            success: false,
            message: "Payment Verification Failed",
        });

    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};



// ---------------- GET ALL TRANSACTIONS ----------------
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Payment.find().sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------- UPDATE STATUS ----------------
const updateTransactionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const updated = await Payment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
    createRazorPayOrder,
    verifyPayment,
    getAllTransactions,
    updateTransactionStatus,
};