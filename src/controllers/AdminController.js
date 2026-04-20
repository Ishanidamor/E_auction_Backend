const User = require("../Model/UserModel");
const Auction = require("../Model/AuctionModel");
const Bid = require("../Model/BidModel");

const getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const liveAuctions = await Auction.countDocuments({ status: "live" });
    const totalUsers = await User.countDocuments({ role: { $ne: "admin" } });
    const totalBids = await Bid.countDocuments({ createdAt: { $gte: last24h } });

    const auctions = await Auction.find({ status: { $in: ["live", "ended"] } });

    let totalRevenue = 0;
    auctions.forEach((a) => {
      if (Array.isArray(a.bids) && a.bids.length > 0) {
        const highest = a.bids.reduce((max, b) => {
          const amt = Number(b.amount) || 0;
          return amt > max ? amt : max;
        }, 0);
        totalRevenue += highest;
      }
    });

    const activeAuctions = await Auction.find({ status: "live" })
      .sort({ endTime: 1 })
      .limit(5);

    const formattedAuctions = activeAuctions.map((a) => {
      const timeLeft = a.endTime
        ? Math.max(0, Math.floor((new Date(a.endTime) - now) / 60000))
        : 0;

      return {
        _id: a._id,
        lotCode: a._id.toString().slice(-6).toUpperCase(),
        title: a.title,
        category: a.category,
        currentBid: a.currentBid ? Number(a.currentBid) : Number(a.startingBid) || 0,
        endsIn: `${timeLeft} min`,
        status: a.status,
      };
    });

    res.json({
      liveAuctions,
      totalUsers,
      totalBids,
      totalRevenue,
      activeAuctions: formattedAuctions,
    });
  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({ message: "Error loading dashboard", error: err.message });
  }
};

module.exports = { getDashboard };