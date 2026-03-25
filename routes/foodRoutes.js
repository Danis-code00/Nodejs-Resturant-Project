const express = require('express');

const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const { createFoodController, getAllFoodController, getFoodById, getFoodByResturantController, updateFoodController, 
    deleteFoodController, placeOrderController, orderStatusController, getAllOrdersController, getMyOrdersController } = require('../controllers/food.controllers');
const adminMiddleware = require('../middlewares/adminMiddleware');

//router
//crate food

router.post('/create', authMiddleware, createFoodController)

// Get all food
router.get('/getAll', getAllFoodController)

//Get food by id
router.get('/get/:id', authMiddleware, getFoodById )

//Get food by restorant
router.get('/getByResturant/:id', authMiddleware, getFoodByResturantController )

// update Food
router.put('/update/:id', authMiddleware, updateFoodController )

//delete Food
router.delete('/delete/:id', authMiddleware, deleteFoodController)

//Place order
router.post('/placeorder', authMiddleware, placeOrderController)

//GET ORDEER
router.get('/orders/all', authMiddleware, adminMiddleware, getAllOrdersController)

// GEt my order
router.get('/myorders', authMiddleware, getMyOrdersController)

// ORDER STATUS

router.post('/orderStatus/:id',  authMiddleware, adminMiddleware,orderStatusController)

module.exports = router