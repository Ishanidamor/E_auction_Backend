const { updateAuctionStatus } = require("../controllers/AuctionController");

const startAuctionScheduler = () => {
  setInterval(() => {
    updateAuctionStatus();
  }, 60000);
};

module.exports = startAuctionScheduler;