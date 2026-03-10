const mongoose = require('mongoose')

// schma
const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:[true, 'user name is required']
    },
    email:{
        type:String,
        required:[true, 'email is required'],
        unique:true
    },
    password:{
        type:String,
        required:[true, 'password is required']
    },
    address:{
        type:Array,
    },
    phone:{
        type:String,
        required:[true,'user type is required']
    },
    usertype:{
        type:String,
        required:[true,'user type is required'],
        default:'client',
        enum:['client','admin','vendor','driver']
    },
    profile:{
        type:String,
        default: 'https://pixabay.com/images/download/x-7797704_1920.png'
    },
    answer:{
        type:String,
        required:[true,'Answer is required']
    }

},{timestamps:true})

//export
module.exports = mongoose.model('User', userSchema)