const Auction = require("../Model/AuctionModel");
const Bid = require("../Model/BidModel");
const User = require("../Model/UserModel");


/* ---------- CREATE AUCTION ---------- */
const createAuction = async (req, res) => {
  try {
    const { title, category, startingBid, reservePrice, description } = req.body;

    const image = req.file ? req.file.path : null;

    const newAuction = new Auction({
      title,
      category,
      startingBid,
      reservePrice,
      description,
      image,
      seller: req.user.id,
      status: "pending",
    });

    await newAuction.save();

    res.status(201).json({
      message: "Auction submitted for approval",
      data: newAuction,
    });
  }
  catch (err) {
  console.error("CREATE AUCTION ERROR:", err); // 👈 ADD THIS
  res.status(500).json({ 
    message: "Error creating auction",
    error: err.message // 👈 ADD THIS
  });
}
};

/* ---------- PENDING AUCTIONS ---------- */
const getPendingAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find({ status: "pending" })
      .populate("seller", "firstName lastName email");

    res.json(auctions);
  } catch (err) {
    res.status(500).json({ message: "Error fetching pending auctions" });
  }
};

/* ---------- APPROVE (MAKE LIVE) ---------- */
const approveAuction = async (req, res) => {
  try {
    const now = new Date();

    const auction = await Auction.findByIdAndUpdate(
      req.params.id,
      {
        status: "live",
        startTime: now,
        endTime: new Date(now.getTime() + 40 * 60 * 1000), // 40 min
      },
      { new: true }
    );

    res.json({ message: "Auction is now LIVE 🔥", auction });
  } catch (err) {
    res.status(500).json({ message: "Error approving auction" });
  }
};

/* ---------- REJECT ---------- */
const rejectAuction = async (req, res) => {
  try {
    const auction = await Auction.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    res.json({ message: "Auction rejected ❌", auction });
  } catch (err) {
    res.status(500).json({ message: "Error rejecting auction" });
  }
};

/* ---------- LIVE AUCTIONS (ADMIN) ---------- */
const getLiveAuctionsAdmin = async (req, res) => {
  try {
    const auctions = await Auction.find({ status: "live" })
      .populate("seller", "firstName lastName email");

    res.json(auctions);
  } catch (err) {
    res.status(500).json({ message: "Error fetching live auctions" });
  }
};

/* ---------- ENDED AUCTIONS ---------- */
const getEndedAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find({ status: "ended" })
      .populate("seller", "firstName lastName email");

    res.json(auctions);
  } catch (err) {
    res.status(500).json({ message: "Error fetching ended auctions" });
  }
};

/* ---------- STOP AUCTION (ADMIN CONTROL) ---------- */
const stopAuction = async (req, res) => {
  try {
    const auction = await Auction.findByIdAndUpdate(
      req.params.id,
      { status: "stopped" },
      { new: true }
    );

    res.json({ message: "Auction stopped by admin 🚫", auction });
  } catch (err) {
    res.status(500).json({ message: "Error stopping auction" });
  }
};

/* ---------- AUTO UPDATE ENDED ---------- */
const updateAuctionStatus = async () => {
  try {
    console.log("Running auction status update...");

    const now = new Date();

    const endedAuctions = await Auction.find({
      endTime: { $lte: now },
    });

    console.log("Found auctions to end:", endedAuctions.length);

    for (let auction of endedAuctions) {

      if (auction.status === "ended") continue;

      const highestBid = await Bid.findOne({ auction: auction._id })
        .sort({ amount: -1 });

      let finalPrice = auction.startingBid;
      let winner = null;

      if (highestBid) {
        finalPrice = highestBid.amount;
        winner = highestBid.bidder;
      }

      auction.status = "ended";
      auction.finalPrice = finalPrice;
      auction.commission = finalPrice * 0.05;
      auction.sellerAmount = finalPrice - auction.commission;
      auction.winner = winner;
      auction.paymentStatus = "pending";
      auction.winningBid = finalPrice;

      await auction.save();
    }

  } catch (err) {
    console.log("Error updating auction status:", err);
  }
};
/* ---------- GET SINGLE AUCTION ---------- */
const getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate("seller", "firstName lastName email");

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    res.json(auction);
  } catch (err) {
    res.status(500).json({ message: "Error fetching auction" });
  }
};

/* ---------- HIGHEST BID ---------- */
const getHighestBid = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    const highestBid = await Bid.findOne({ auction: req.params.id })
  .sort({ amount: -1 });

res.json({
  highestBid: highestBid?.amount || auction.startingBid,
});

    res.json({ highestBid });
  } catch (err) {
    res.status(500).json({ message: "Error fetching highest bid" });
  }
};

/* ---------- PLACE BID ---------- */
const placeBid = async (req, res) => {
  try {
    const { amount } = req.body;

    const auction = await Auction.findById(req.params.id);

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    if (auction.status !== "live") {
      return res.status(400).json({ message: "Auction is not active" });
    }

    if (auction.endTime < new Date()) {
      return res.status(400).json({ message: "Auction has ended" });
    }

    const highestBid = auction.bids.length
      ? Math.max(...auction.bids.map((b) => b.amount))
      : auction.startingBid;

    if (amount <= highestBid) {
      return res.status(400).json({
        message: `Bid must be greater than ₹${highestBid}`,
      });
    }

    auction.bids.push({
      user: req.user.id,
      amount,
    });

    auction.currentBid = amount;

    await auction.save();

    res.json({
      message: "Bid placed successfully 🔥",
      highestBid: amount,
    });
  } catch (err) {
    res.status(500).json({ message: "Error placing bid" });
  }
};

/* ---------- SELLER AUCTIONS ---------- */
const getSellerAuctions = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const auctions = await Auction.find({ seller: sellerId })
      .sort({ createdAt: -1 });

    // 🔥 ADD THIS LOGIC
    const auctionsWithBids = await Promise.all(
      auctions.map(async (auction) => {
        const highestBid = await Bid.findOne({ auction: auction._id })
          .sort({ amount: -1 });

        const bidCount = await Bid.countDocuments({
          auction: auction._id,
        });

        return {
          ...auction.toObject(),
          currentBid: highestBid?.amount || auction.startingBid,
          bidCount, // ✅ for frontend
        };
      })
    );

    res.status(200).json(auctionsWithBids);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getReport = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    /* ---------- TOTAL AUCTIONS ---------- */
    const totalAuctions = await Auction.countDocuments({
      createdAt: { $gte: fromDate },
    });

    /* ---------- TOTAL BIDS ---------- */
    const totalBids = await Bid.countDocuments({
      createdAt: { $gte: fromDate },
    });

    /* ---------- GMV (SUM OF WINNING BIDS) ---------- */
    const endedAuctions = await Auction.find({
      status: "ended",
      updatedAt: { $gte: fromDate },
    });

   let gmv = 0;

for (let auction of endedAuctions) {
  const highestBid = await Bid.findOne({ auction: auction._id })
    .sort({ amount: -1 });

  if (highestBid) {
    gmv += highestBid.amount;
  }
}
  

    /* ---------- DAILY DATA (FOR GRAPH) ---------- */
    const dailyData = [];

    for (let i = 0; i < days; i++) {
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const count = await Auction.countDocuments({
        createdAt: {
          $gte: dayStart,
          $lte: dayEnd,
        },
      });

      dailyData.unshift(count);
    }

    /* ---------- CATEGORY STATS ---------- */
    const categoryStats = await Auction.aggregate([
      {
        $match: { createdAt: { $gte: fromDate } },
      },
      {
        $group: {
          _id: "$category",
          lots: { $sum: 1 },
        },
      },
    ]);

    /* ---------- TOP AUCTIONS ---------- */
    const topAuctions = await Auction.find({ status: "ended" })
      .sort({ currentBid: -1 })
      .limit(5);

    res.json({
      auctions: totalAuctions,
      bids: totalBids,
      gmv,
      daily: dailyData,
      categories: categoryStats,
      topLots: topAuctions,
    });
  } catch (err) {
    console.error("REPORT ERROR:", err); // 🔥 IMPORTANT DEBUG
    res.status(500).json({ message: "Error generating report" });
  }
};

const getAuctionsByCategory = async (req, res) => {
  try {
    const category = req.params.category.toLowerCase();

    const auctions = await Auction.find({
      category: category,
      status: "live",
    }).sort({ createdAt: -1 });

    res.status(200).json(auctions);
  } catch (err) {
    console.log("Category Filter Error:", err);
    res.status(500).json({ message: "Error fetching auctions by category" });
  }
};

const getBuyerWonAuctions = async (req, res) => {
  try {
    const userId = req.user.id;

    const auctions = await Auction.find({
      winner: userId,
      status: "ended",
    }).sort({ updatedAt: -1 });

    res.json(auctions);

  } catch (err) {
    res.status(500).json({ message: "Error fetching won auctions" });
  }
};

const completePayment = async (req, res) => {
  try {
    const { auctionId } = req.body;

    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    // ✅ Only winner can pay
    if (auction.winner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only winner can complete payment",
      });
    }

    if (auction.paymentStatus === "completed") {
      return res.json({ message: "Already paid" });
    }

    // 💰 Simulate payment success
    auction.paymentStatus = "completed";

    await auction.save();

    res.json({
      message: "Payment successful ✅",
      amountPaid: auction.finalPrice,
    });

  } catch (err) {
    res.status(500).json({ message: "Payment error" });
  }
};

module.exports = {
  createAuction,
  getPendingAuctions,
  approveAuction,
  rejectAuction,
  getLiveAuctionsAdmin,
  getEndedAuctions,
  stopAuction,
  updateAuctionStatus,
  getAuctionById,
  getHighestBid,
  placeBid,
  getSellerAuctions,
  getReport,
  getAuctionsByCategory,
  completePayment,
  getBuyerWonAuctions
};