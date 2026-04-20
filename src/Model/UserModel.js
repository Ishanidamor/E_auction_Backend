const mongoose = require("mongoose")
const Schema = mongoose.Schema

const userSchema = new Schema({

    firstName:{
        type:String,
        required:true  
    },
    lastName:{
        type:String,
        required:true
    },
    email:{
        type:String,    
        required:true,
        unique:true
    },      
    password:{
        type:String,
        required:true       
    },

    role: {
        type: String,
        enum: ["buyer","seller","admin"],
        default: "buyer"
    },

    // ✅ ADD THIS (VERY IMPORTANT)
    status: {
        type: String,
        enum: ["Active", "Suspended", "Pending"],
        default: "Active"
    },

    // ✅ OPTIONAL (for notes section)
    notes: {
        type: String,
        default: ""
    },

    displayName: {
      type: String,
    },

    phone: {
      type: String,
    },

    country: {
      type: String,
    },

    timezone: {
      type: String,
    },

    bio: {
      type: String,
    }

}, { timestamps: true }) // ✅ IMPORTANT

module.exports = mongoose.model("User",userSchema)