const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
    name:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },

phone:{
        type:String,
        default:""
    },

    password:{
        type:String,
        required:true
    },

role:{
        type:String,
        enum:["patient","doctor","admin"],
        default:"patient"
    },

    // Doctor profile linkage (set when a doctor registers using a database doctor)
    doctorId:{
        type:String,
        default:""
    },

    department:{
        type:String,
        default:""
    },

    specialty:{
        type:String,
        default:""
    }
},
{
    timestamps:true
});

module.exports = mongoose.model("User", userSchema);