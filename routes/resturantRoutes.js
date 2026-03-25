const express = require('express');

const router = express.Router();



const authMiddleware = require('../middlewares/authMiddleware');
const { createResturantController, getAllResturantController, getResturantByIdController, deleteResturantController, updateResturantController } = require('../controllers/resturantController');



//router

router.post('/test', (req, res) => res.send('category router works'));

// create restorant 
router.post('/create',authMiddleware, createResturantController)

// GET ALL RESTORANT ||GET
router.get('/getAll', getAllResturantController)

//GET RESTORANT BY ID
router.get('/get/:id', getResturantByIdController)

//update restureants
router.put('/update/:id', authMiddleware, updateResturantController)

//Delete Restont

router.delete('/delete/:id', authMiddleware, deleteResturantController  )

module.exports = router;