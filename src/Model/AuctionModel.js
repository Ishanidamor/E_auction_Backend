const mongoose = require("mongoose");

const auctionSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: true 
    },

    category: {
      type: String,
      required: true,
      lowercase: true,
      enum: [
        "electronics",
        "art",
        "antiques",
        "collectibles",
        "fashion",
        "jewelry",
        "vehicles",
        "real-estate",
        "other"
      ]
    },

    startingBid: { 
      type: Number, 
      required: true,
      min: [1, "Starting bid must be at least 1"]
    },

    reservePrice: { 
      type: Number 
    },

    description: { 
      type: String, 
      required: true 
    },

    image: { 
      type: String 
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "live", "ended", "rejected", "stopped"],
      default: "pending",
    },

    startTime: { 
      type: Date 
    },

    endTime: { 
      type: Date 
    },

    currentBid: {
      type: Number,
      default: function () {
        return this.startingBid;
      },
    },

    finalPrice: {
      type: Number,
      default: 0,
    },

    commission: {
      type: Number,
      default: 0,
    },

    sellerAmount: {
      type: Number,
      default: 0,
    },
      winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      winningBid: {
        type: Number,
      },

      paymentStatus: {
        type: String,
        enum: ["pending", "paid"],
        default: "pending",
      },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Auction", auctionSchema);