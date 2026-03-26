// CREATEE FOOD
const foodModel = require('../models/foodModel');
const orderModel = require('../models/orderModel');
const createFoodController = async(req,res) => {
    try{
        const {title, 
            description, 
            price, 
            imageUrl, 
            foodTags, 
            category, 
            code, 
            isAvailable,
            resturant, 
            rating, 
            ratingCount} = req.body;
            if(!title || !description || !resturant){
                return res.status(500).send({
                    success:false,
                    message:'Please Provide all fields'
                })
            }
        const newFood = new foodModel({
            title, 
            description, 
            price, 
            imageUrl, 
            foodTags, 
            category, 
            code, 
            isAvailable,
            resturant, 
            rating, 
            ratingCount
        });
        await newFood.save()
        res.status(201).send({
            success:true,
            message: 'New food item Created',
            newFood,
        });

    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message: 'Error in create food api',
            error
        })
    }
}

//get all foods
const getAllFoodController = async(req, res) => {
    try{
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const skip = (page - 1) * limit

        const total = await foodModel.countDocuments()
        const food = await foodModel.find({}).populate({ path: 'category', strictPopulate: false }).skip(skip).limit(limit)

        res.status(200).send({
            success: true,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            food,
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error In Get All Foods API',
            error
        })
    }
}

//get food by id
const getFoodById = async(req, res) => {
    try{
        const foodId = req.params.id;
        if(!foodId){
            return res.status(404).send({
                success:false,
                message: 'No foodId found'
            })
        }
        const food = await foodModel.findById(foodId).populate({ path: 'category', strictPopulate: false })
        if(!food){
            return res.status(404).send({
                success:false,
                message: 'No food found in id'
            })
        }
        res.status(200).send({
            success:true,
            food,
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:"Failed to get food by api",
            error,
        })
    }
}


//get food by id
const getFoodByResturantController = async(req, res) => {
    try{
        const resturantId = req.params.id;
        if(!resturantId){
            return res.status(404).send({
                success:false,
                message: 'No foodId found'
            })
        }
        const food = await foodModel.find({resturant:resturantId}).populate({ path: 'category', strictPopulate: false })
        if(!food){
            return res.status(404).send({
                success:false,
                message: 'No food found in id'
            })
        }
        res.status(200).send({
            success:true,
            message:"Food Based on resturant",
            food,
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:"Failed to get food by api",
            error,
        })
    }
}

//Update food item
const updateFoodController = async(req, res) => {
    try{
        const foodID = req.params.id
        if(!foodID){
            return res.status(404).send({
                success:false,
                message:"no food id was found"
            })
        }
        const food = await foodModel.findById(foodID)
        if(!food){
            return res.status(404).send({
                success:false,
                message:"no food found"
            })
        }
        const{title, 
            description, 
            price, 
            imageUrl, 
            foodTags, 
            category, 
            code, 
            isAvailable,
            resturant, 
            rating, 
            ratingCount} = req.body
        const updatedFood = await foodModel.findByIdAndUpdate(foodID, {
            title, 
            description, 
            price, 
            imageUrl, 
            foodTags, 
            category, 
            code, 
            isAvailable,
            resturant, 
            rating, 
            ratingCount
        }, {new:true}) 
        res.status(200).send({
            success:true,
            message:"Update was Successful"
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message: 'Error in update food api'
        })
    }
}

//delete food
const deleteFoodController = async(req, res) => {
    try {
        const foodId = req.params.id
        if(!foodId){
            return res.status(404).send({
                success:false,
                message:"provide food id"
            })
        }
        const food=await foodModel.findById(foodId)
        if(!food){
            return res.status(404).send({
                success: false,
                message:"No food Found with id"
            })
        }
        await foodModel.findByIdAndDelete(foodId)
        res.status(200).send({
            success:true,
            message: "Food Item Deleted",
        })

    } catch (error) {
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in Delete food api',
            error
        })
    }
}
// place order

const placeOrderController = async(req, res) => {
    try {
        const {cart, payment} = req.body
        if(!cart ){
            return res.status(500).send({
                success:false,
                message:'please food cart or payment method'
            })
        }
        let total = 0
        //cal
        cart.map((i)=> {
            total += i.price
        })

        const newOrder = new orderModel({
            foods:cart,
            payment,
            buyer: req.user.id
        })
        await newOrder.save()
        res.status(201).send({
            success:true,
            message:'Order Placed sucessfully',
            newOrder,
        })
    } catch (error) {

        console.log(error)
        res.status(500).send({
            success:false,
            message:'error in order API',
            error

        })
        
    }
}

// GET ALL ORDERS
const getAllOrdersController = async (req, res) => {
    try {
      const orders = await orderModel.find({}).populate('buyer', 'username email phone')
      res.status(200).send({
        success: true,
        totalOrders: orders.length,
        orders,
      })
    } catch (error) {
      console.log(error)
      res.status(500).send({
        success: false,
        message: 'Error in get all orders API',
        error
      })
    }
  }

// GET MY ORDER
const getMyOrdersController = async (req, res) => {
  try {
    const orders = await orderModel.find({ buyer: req.user.id }).sort({ createdAt: -1 })
    res.status(200).send({ success: true, orders })
  } catch (error) {
    console.log(error)
    res.status(500).send({ success: false, message: 'Error fetching orders', error })
  }
}

//CHANGE ORDER STATUS
const orderStatusController = async(req, res) => {
    try {
        const orderId = req.params.id
        if(!orderId){
         return res.status(404).send({
            success:false,
            message:"Please Provide valid order id"
         })   
        }
        const {status} = req.body
        const order = await orderModel.findByIdAndUpdate(orderId,{status},{new:true})
        res.status(200).send({
            success:true,
            message: "Order Status Update"
        })
        
    } catch (error) {
        console.log(error)
        res.status(500).send({
            success:false,
            message:"Error in order Status API",
        })
        
    }
}


module.exports={createFoodController, getAllFoodController, getFoodById , getFoodByResturantController, updateFoodController, 
    deleteFoodController, placeOrderController,orderStatusController, getAllOrdersController, getMyOrdersController}