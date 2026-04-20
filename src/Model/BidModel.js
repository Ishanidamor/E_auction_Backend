const mongoose = require("mongoose");

const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auction",
      required: true,
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [1, "Bid amount must be greater than 0"],
    },
  },
  { timestamps: true }
);

// Index for faster highest bid queries
bidSchema.index({ auction: 1, amount: -1 });

module.exports = mongoose.model("Bid", bidSchema);