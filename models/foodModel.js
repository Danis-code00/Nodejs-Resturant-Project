const mongoose = require('mongoose')

const foodSchema = new mongoose.Schema(
    {
        title:{
        type:String,
        required:[true,'Food is require']
        },
        description:{
            type:String,
            required:[true,'Food description is Required']
        },
        price:{
            type:Number,
            required:[true, 'Food price is required']
        },
        imageUrl:{
            type:String,
            default: "https://png.pngtree.com/png-vector/20220705/ourmid/pngtree-food-logo-png-image_5687686.png"
        },
        foodTags :{ 
            type:String,

        },
        category:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category'
        },
        code:{
            type: String,
        },
        isAvailable:{
            type: Boolean,
            default:true,
        },
        resturant:{
            type:mongoose.Schema.Types.ObjectId,
            ref : "Resturant"
        },
        rating:{
            type: Number,
            default: 5,
            min: 1,
            max: 5,
        },
        ratingCount:{
            type:String,
        },
    },   
    {timestamps: true}
    
)
//export
module.exports = mongoose.model('Food', foodSchema)