const express = require('express');

const router = express.Router();



const authMiddleware = require('../middlewares/authMiddleware');
const { createCatController, getAllCatController, updateCatController, deleteCatController } = require('../controllers/categoryController');



//router
// create CATEGORIES
router.post('/create', createCatController)

// GET ALL CAT
router.get('/getAll', getAllCatController);

//UPDATE CAT ROUTE
router.put('/update/:id',authMiddleware, updateCatController)

//DELETE CAT 
router.delete('/delete/:id', authMiddleware, deleteCatController)

module.exports = router