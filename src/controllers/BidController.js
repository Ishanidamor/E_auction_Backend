const Bid = require("../Model/BidModel");
const Auction = require("../Model/AuctionModel");

const placeBid = async (req, res) => {
  try {
    const { auctionId, amount } = req.body;
    const userId = req.user.id;

    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    // ✅ Check auction status
    if (auction.status !== "live") {
      return res.status(400).json({ message: "Auction not live" });
    }

    // ✅ Check auction time
    if (auction.endTime && new Date() > auction.endTime) {
      return res.status(400).json({ message: "Auction has ended" });
    }

    // ❌ Prevent seller from bidding
    if (auction.seller.toString() === userId) {
      return res.status(400).json({
        message: "Seller cannot bid on own auction",
      });
    }

    // ✅ Get highest bid
    const highestBid = await Bid.findOne({ auction: auctionId })
      .sort({ amount: -1 });

    const minBid = highestBid
      ? highestBid.amount + 100
      : auction.startingBid;

    if (amount < minBid) {
      return res.status(400).json({
        message: `Bid must be at least ₹${minBid}`,
      });
    }

    // ✅ Create bid
    const newBid = await Bid.create({
      auction: auctionId,
      bidder: userId,
      amount,
    });

    // 🔥 IMPORTANT: Update auction currentBid
    auction.currentBid = amount;
    await auction.save();

    res.status(201).json({
      message: "Bid placed successfully",
      bid: newBid,
      currentBid: auction.currentBid,
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error placing bid" });
  }
};
const getAuctionBids = async (req, res) => {
  try {
    const { auctionId } = req.params;

    const bids = await Bid.find({ auction: auctionId })
      .populate("bidder", "firstName lastName")
      .sort({ createdAt: -1 }); // latest first

    res.json(bids);
  } catch (err) {
    res.status(500).json({ message: "Error fetching bids" });
  }
};
const getSellerRequests = async (req, res) => {
  try {
    const sellerId = req.user.id;

    // 1. Find auctions created by this seller
    const auctions = await Auction.find({
        seller: sellerId,
        status: { $ne: "ended" } // exclude previous auctions
      });

    const auctionIds = auctions.map(a => a._id);

    // 2. Find bids on those auctions
    const bids = await Bid.find({ auction: { $in: auctionIds } })
      .populate("bidder", "firstName lastName email")
      .populate("auction", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(bids);

  } catch (error) {
    console.error("Seller Requests Error:", error);
    res.status(500).json({ message: "Error fetching seller requests" });
  }
};
const getBuyerBids = async (req, res) => {
  try {
    const userId = req.user.id;

    const bids = await Bid.find({ bidder: userId })
   .populate({
  path: "auction",
  select: "title category endTime finalPrice winner", // 👈 ADD THIS
  populate: {
    path: "winner",
    select: "_id firstName lastName"
  }
})
.populate("bidder", "_id") // 👈 ADD THIS LINE
      .sort({ createdAt: -1 });

    res.status(200).json(bids);

  } catch (error) {
    console.error("Buyer Bids Error:", error);
    res.status(500).json({ message: "Error fetching buyer bids" });
  }
};
const getHighestBid = async (req, res) => {
  try {
    const { auctionId } = req.params;

    const highestBid = await Bid.findOne({ auction: auctionId })
      .sort({ amount: -1 })
      .populate("bidder", "firstName lastName");

    res.json(highestBid);
  } catch (err) {
    res.status(500).json({ message: "Error fetching highest bid" });
  }
};
// ---------- ADMIN MONITORING ----------
const getMonitoringData = async (req, res) => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    // get recent bids
    const bids = await Bid.find({
      createdAt: { $gte: oneHourAgo },
    })
      .populate("bidder", "firstName lastName email")
      .populate("auction", "title");

    // group by user + auction
    const map = {};

    bids.forEach((bid) => {
      const key = `${bid.bidder._id}_${bid.auction._id}`;

      if (!map[key]) {
        map[key] = {
          user: bid.bidder.email,
          name: `${bid.bidder.firstName} ${bid.bidder.lastName}`,
          auctionId: bid.auction.title,
          bidsLastHour: 0,
          lastBidTime: bid.createdAt,
        };
      }

      map[key].bidsLastHour += 1;
    });

    // convert to array & detect severity
    const events = Object.values(map)
      .map((item, index) => {
        let severity = "Low";

        if (item.bidsLastHour > 15) severity = "High";
        else if (item.bidsLastHour >= 8) severity = "Medium";

        return {
          id: index + 1,
          user: item.user,
          name: item.name,
          auctionId: item.auctionId,
          reason: "High bidding frequency",
          severity,
          bidsLastHour: item.bidsLastHour,
          detectedAt: item.lastBidTime,
          notes: `${item.bidsLastHour} bids in last 1 hour`,
          status: "Open",
        };
      })
      .filter((e) => e.bidsLastHour >= 3); // ignore very low activity

    res.json(events);
  } catch (err) {
    console.error("Monitoring Error:", err);
    res.status(500).json({ message: "Error fetching monitoring data" });
  }
};

module.exports = { 
    placeBid,
    getAuctionBids,
    getSellerRequests,
    getBuyerBids,
    getMonitoringData,
    getHighestBid

};