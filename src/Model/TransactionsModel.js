const mongoose = require("mongoose")
const Schema = mongoose.Schema

const userSchema = new Schema({
    
    ProductId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Products",
    },
    BuyerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
    },
    SellerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
    },
    FinalBidAmount:{
        type:Number,
        required:true  
    },
    PaymentMethod:{
        type:String,
        enum:["Credit Card","PayPal","Bank Transfer"],
        required:true
    },
    PaymentStatus:{
        type:String,
        enum:["Pending","Completed","Failed"],
        default:"Pending"
    },
    TransactionDate:{
        type:Date,
        default:Date.now    
    }

    })
module.exports = mongoose.model("Transaction",userSchema)