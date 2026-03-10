const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema(
    {
        title:{
            type:String,
            required:[true,'category title is required']
        },
        imageUrl:{
            type:String,
            default:
                "https://png.pngtree.com/png-vector/20220705/ourmid/pngtree-food-logo-png-image_5687686.pngs"
        }
    }
)
//export
module.exports = mongoose.model('Category', categorySchema)