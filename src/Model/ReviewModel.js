const mongoose = require("mongoose")
const Schema = mongoose.Schema

const userSchema = new Schema({
    ProductId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Products"
    },
    reviewerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"    
    },
    rating:{
        type:Number,
        required:true,
    },
    comment:{
        type:String,
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now
    }

    })
module.exports = mongoose.model("reviews",userSchema)