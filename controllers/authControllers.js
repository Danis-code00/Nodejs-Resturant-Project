const userModel = require("../models/userModel");
const bcrypt = require('bcryptjs');
const JWT = require('jsonwebtoken');


// check user
const registerController = async(req,res) => {
    try{
        const {username, email, password, phone,address, answer} = req.body
        // validate
        if(!username || !email || !password || !phone || !address || !answer){
            return res.status(400).send({
                success:false,
                message:'Please provide all fields'
            })
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if(!emailRegex.test(email)){
            return res.status(400).send({
                success:false,
                message:'Please provide a valid email address'
            })
        }
        if(password.length < 6){
            return res.status(400).send({
                success:false,
                message:'Password must be at least 6 characters'
            })
        }

        // check user
        const existing = await userModel.findOne({email})
        if(existing){
            return res.status(409).send({
                success:false,
                message: 'Email already registered'
            })
        }
          // hashing password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt)


        // create new user
        const user = await userModel.create({username, email, password: hashedPassword, phone,address, answer})
        user.password = undefined
        res.status(201).send({
            success:true,
            message: "Successfully Registered",
            user,
        }
        )
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error In Register API',
            error
        })
    }
};

// LOGIN

const loginController = async (req,res) => {
    try{
        const {email,password} = req.body
        //val;dation
        if(!email || !password){
            return res.status(400).send({
                success:false,
                message:'Please provide email and password'
            })
        }
        // check user
        const user = await userModel.findOne({email})
        if(!user){
            return res.status(404).send({
                success:false,
                message:'User not found'
            }
            )
        }

        //check user password | compare password
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch)
            return res.status(401).send({
                success:false,
                message: "Invalid Credentials"
        })

        //token
        const token = JWT.sign({ id: user._id, usertype: user.usertype }, process.env.JWT_SECRET, {
        expiresIn:"7d",
        });

        user.password = undefined;
        res.status(200).send({
            success:true, 
            message : "login Successfully",
            user,
            token,
        })
    }
    catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in Login API',
            error
        })
    }
}

module.exports = {registerController, loginController};