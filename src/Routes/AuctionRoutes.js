const express = require("express");
const router = express.Router();
const auctionController = require("../controllers/AuctionController");
const validateToken = require("../middleware/AuthMiddleware");
const upload = require("../middleware/Upload");

/* ---------- SELLER ---------- */
router.post(
  "/create",
  validateToken,
  upload.single("image"),
  auctionController.createAuction
);

/* ---------- ADMIN ---------- */
router.get("/pending", validateToken, auctionController.getPendingAuctions);

router.put("/approve/:id", validateToken, auctionController.approveAuction);

router.put("/reject/:id", validateToken, auctionController.rejectAuction);

// ✅ NEW
router.get("/live-admin", validateToken, auctionController.getLiveAuctionsAdmin);

router.get("/ended", validateToken, auctionController.getEndedAuctions);

router.put("/stop/:id", validateToken, auctionController.stopAuction);

/* ---------- PUBLIC ---------- */
// ✅ ONLY LIVE auctions for users
router.get("/live", auctionController.getLiveAuctionsAdmin);
router.get("/report", validateToken, auctionController.getReport);
// Auction details
router.get("/:id", auctionController.getAuctionById);

// Highest bid
router.get("/:id/highest-bid", auctionController.getHighestBid);

// Place bid
router.post("/:id/bid", validateToken, auctionController.placeBid);

// Seller auctions
router.get("/seller/my-auctions",validateToken,auctionController.getSellerAuctions);

//auctions by category 
router.get("/category/:category",auctionController.getAuctionsByCategory);

router.get("/buyer/won", validateToken,auctionController. getBuyerWonAuctions);

router.post("/payment", validateToken, auctionController. completePayment);


module.exports = router;