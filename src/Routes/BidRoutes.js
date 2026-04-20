const express = require("express");
const router = express.Router();

const { 
  placeBid, 
  getAuctionBids, 
  getHighestBid,   // ✅ ADD THIS
  getSellerRequests, 
  getBuyerBids,
  getMonitoringData
} = require("../controllers/BidController");

const validateToken = require("../middleware/AuthMiddleware");

// ---------- ADMIN ----------
router.get("/monitoring", validateToken, getMonitoringData);

// ---------- USER ----------
router.post("/place", validateToken, placeBid);
router.get("/seller-requests", validateToken, getSellerRequests); 
router.get("/my-bids", validateToken, getBuyerBids);

// ---------- AUCTION BIDS ----------
router.get("/highest/:auctionId", validateToken, getHighestBid); // ✅ NEW
router.get("/:auctionId", validateToken, getAuctionBids);

module.exports = router;