// CREATE CATEGORIES

const categoryModel = require("../models/categoryModel")

const createCatController = async(req, res) => {
    try{
        const{title, imageUrl} = req.body
        //val
        if (!title){
            return res.status(500).send({
                success:false,
                message:'please provide category title or image'
            })
        }
        const newCatagory = new categoryModel({title,imageUrl})
        await newCatagory.save()
        res.status(201).send({
            success:true,
            message:"category created",
            newCatagory,
        })
        }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message: "Error in create cat api",
            error
        })
    }
}

//GET ALL CAT

const getAllCatController = async(req,res) => {
    try{
        const categories = await categoryModel.find({})
        if (!categories){
            return  res.status(404).send({
                success:false,
                message: 'No categories found'
            })
        }
        res.status(200).send({
            success:true,
            totalCat: categories.length,
            categories,
        });
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in get all category API'
        })
    }
};

//UPDATRE 
const updateCatController = async(req,res) => {
    try{
        const {id} =req.params;
        const{title, imageUrl} = req.body
        const updateCategory = await categoryModel.findByIdAndUpdate(id, {title, imageUrl}, {new:true})
        if (!updateCategory){
            return  res.status(500).send({
                success:false,
                message: 'No categories found'
            })
        }
        res.status(200).send({
            success:true,
            message:"category updated successfully",
            updateCategory,
        });
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in update cat API'
        })
    }
};

//DELETE CAT 
const deleteCatController = async(req, res) => {
    try{
        const {id} =req.params;
        if (!id){
            return  res.status(500).send({
                success:false,
                message: 'pls provide category ID'
            })
        }
        const category = await categoryModel.findById(id)
        if(!category){
            return res.status(500).send({
                success:false,
                message:'No Category Found with this ID',
            })
        }
        await categoryModel.findByIdAndDelete(id)
        res.status(200).send({
            success: true,
            message:'category Deleted Successfully'
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in delete cat API',
        })
    }
};



module.exports = {createCatController, getAllCatController, updateCatController, deleteCatController  };