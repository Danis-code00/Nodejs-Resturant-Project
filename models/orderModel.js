const mongoose = require('mongoose')
const categoryModel = require('./categoryModel')

const ordersSchema = new mongoose.Schema(
    {
        foods:[
            {
                title: String,
        price: Number,
        description: String,
            }
        ],
        payment:{},
        buyer:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'Users'
        },
        status:{
            type:String,
            enum:['preparing', 'prepare','on the way', 'delivered'],
            default:'preparing',
        },
            
        
    },   
    {timestamps: true}
    
)
//export
module.exports = mongoose.model('Order', ordersSchema)