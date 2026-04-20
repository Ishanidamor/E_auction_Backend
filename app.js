const express = require("express")
const app = express()
const cors = require("cors")
require("dotenv").config()
app.use(cors());
app.use(express.json());


const DBConnection = require("./src/utils/DBConnection")
DBConnection()

const userRoutes = require("./src/Routes/UserRoutes")
app.use("/user",userRoutes)

const auctionRoutes = require("./src/Routes/AuctionRoutes");
app.use("/auction", auctionRoutes);

const bidRoutes = require("./src/Routes/BidRoutes");
app.use("/bid", bidRoutes);

const adminRoutes = require("./src/Routes/AdminRoutes");
app.use("/admin", adminRoutes);

const contactRoutes = require("./src/Routes/ContactRoutes");
app.use("/api", contactRoutes);

app.use("/uploads", express.static("uploads"));



const startAuctionScheduler = require("./src/utils/auctionSchedular");
startAuctionScheduler(); //shows auction time live or ended 

const { updateAuctionStatus } = require("./src/controllers/AuctionController");

setInterval(() => {
  updateAuctionStatus();
}, 10000); // every 10 seconds

const PORT = process.env.PORT
app.listen(PORT,()=>{
    console.log(`server started on port ${PORT}`)
})
//server creation
