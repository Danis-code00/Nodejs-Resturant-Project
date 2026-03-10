const express = require('express');
const router = express.Router();

const { getUserController, updateUserController, resetPasswordController, updatePasswordController, deleteProfileController } = require('../controllers/userController');

const authMiddleware = require('../middlewares/authMiddleware');



//router

//get user data
router.get('/getUser', authMiddleware,getUserController);

//UPdate profile
router.put('/updateUser', authMiddleware, updateUserController);

// password update
router.put('/updatePassword', authMiddleware, updatePasswordController)

//reset password
router.put('/resetPassword', resetPasswordController)

// delete user 
router.delete('/deleteUser/:id', authMiddleware, deleteProfileController )


module.exports = router;