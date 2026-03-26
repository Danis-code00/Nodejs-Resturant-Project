const userModel = require("../models/userModel");
const bcrypt = require('bcryptjs');

//get user info
const getUserController = async (req, res) => {
    try{
        //find user
        const user = await userModel.findById({_id:req.user.id})
        //validation
        if(!user){
            return res.status(404).send({
                success:false,
                message:'User Not Found'
            })
        }
        user.password= undefined
        //resp
        res.status(200).send({
            success :true,
            message:'User get Successfully',
            user
        })
    }catch(error){
        res.status(500).send({
            success:false,
            message:'Error in get user API',
            error
        })
    }
    // res.status(200).send('User Data');
    // console.log(req.user.id);

};

//UPDATE USER
const updateUserController = async (req,res) => {
    try{
        // find user
        const user = await userModel.findById({_id: req.user.id} )
        //validation
        if(!user){
            return res.status(404).send({
                success:false,
                message: 'user not found'
            })
        }
        //update
        const {username, address, phone} = req.body;
        if(username) user.username = username ;
        if(address) user.address = address ;
        if(phone) user.phone = phone ;
        //save user
        await user.save()
        user.password = undefined;
        res.status(200).send({
            success:true,
            message:"USER updated sucessfully",
            user
        }
        )

    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in update userr api',
        error
        })
    }
}

//Update user password
const updatePasswordController = async(req,res) =>{
    try{
        const user = await userModel.findById({_id:req.user.id})
            //validation
            if(!user){
                return res.status(404).send({
                    success:false,
                    message:'User not found'
            })
            }
        //get data from user
        const {oldPassword, newPassword }= req.body;
            if(!oldPassword || !newPassword){
                return res.status(400).send({
                success:false,
                message: 'Please provide old and new password'
                })
            }
            if(newPassword.length < 6){
                return res.status(400).send({
                    success:false,
                    message: 'New password must be at least 6 characters'
                })
            }
            const isMatch = await bcrypt.compare(oldPassword, user.password)
                    if(!isMatch)
                        return res.status(401).send({
                            success:false,
                            message: "Invalid old password"
                    });
                // hashing password
                            const salt = await bcrypt.genSalt(10);
                            const hashedPassword = await bcrypt.hash(newPassword, salt)

                            user.password = hashedPassword
                            await user.save();
                    res.status(200).send({
                        success:true,
                        message: "password updateed"
                        
                        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            sucess:false,
            message: 'Error In password Update Api',
            error

        })
    }
}

//reset password
const resetPasswordController = async (req, res) =>{
    try{
        const {email, newPassword, answer} = req.body;
        if(!email || !newPassword || !answer){
            return res.status(400).send({
                success:false,
                message: 'Please provide all fields'
            })
        }
        if(newPassword.length < 6){
            return res.status(400).send({
                success:false,
                message: 'Password must be at least 6 characters'
            })
        }
        const user = await userModel.findOne({email, answer})
        if(!user){
            return res.status(404).send({
                success:false,
                message:'User not found or invalid answer'
            })
        }
        // hashing password
                    const salt = await bcrypt.genSalt(10);
                    const hashedPassword = await bcrypt.hash(newPassword, salt)
                    user.password = hashedPassword  
                    await user.save()
                    res.status(200).send({
                        success:true,
                        message:'Password reset sucessful',
                        
                    })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'error in password RESET API',
            error
        })
    }
}

//delete profile
const deleteProfileController = async(req, res) => {
    try{
        await userModel.findByIdAndDelete(req.user.id)
        return res.status(200).send({
            success:true,
            message:"Your account has been deleted",
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message: 'Error In Deleting Profile Api',
            error
        })
    }
}

module.exports = { getUserController, updateUserController, resetPasswordController , updatePasswordController, deleteProfileController };