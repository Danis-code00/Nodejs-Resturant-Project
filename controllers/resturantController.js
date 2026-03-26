// CREATE RESTORANT
const resturantModel = require('../models/resturantModel');

const createResturantController = async (req, res) => {
    try {
        const data = req.body;
        
        // handles both array and single object
        if (Array.isArray(data)) {
            await resturantModel.insertMany(data);
        } else {
            const { title, cords } = data;
            if (!title || !cords) {
                return res.status(400).send({
                    success: false,
                    message: "Please provide title and address",
                });
            }
            await resturantModel.create(data);
        }

        res.status(201).send({
            success: true,
            message: "Restaurant(s) Created Successfully",
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: 'Error in creating restaurant API',
            error
        });
    }
};

//GET ALL RESTURANT
const getAllResturantController = async(req, res) => {
    try{
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const skip = (page - 1) * limit

        const total = await resturantModel.countDocuments()
        const resturants = await resturantModel.find({}).skip(skip).limit(limit)

        return res.status(200).send({
            success:true,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            resturants,
        })
    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message:'Error in Get all resturant API'
        })
    }
};

// GET RSTORANT BY ID

const getResturantByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({
        success: false,
        message: "Restaurant ID is required",
      });
    }

    const resturant = await resturantModel.findById(id);

    if (!resturant) {
      return res.status(404).send({
        success: false,
        message: "Restaurant not found",
      });
    }

    return res.status(200).send({
      success: true,
      message: "Restaurant fetched successfully",
      data: resturant,
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in Get Restaurant by ID API",
    });
  }
};

// UPDATE RESTURANTS
const updateResturantController = async (req, res) => {
    try {
      const updated = await resturantModel.findByIdAndUpdate(req.params.id, req.body, { new: true })
      res.status(200).send({ 
        success: true, message: 'Restaurant updated', updated 
    })
    } catch (error) {
      res.status(500).send({ 
        success: false, message: 'Error updating restaurant', error 
    })
    }
  }

// DELETE RESTURANR

const deleteResturantController = async(req, res) => {
    try{
            const resturantId = req.params.id
            if(!resturantId){
                return  res.status(404).send({
                    succeess:false,
                    message:'No Resturant Found Or Provided Resturant ID'
                })
            }
            await resturantModel.findByIdAndDelete(resturantId)
            res.status(200).send({
                succeess:true,
                message:'Resturant Delete Successfully'
            })
    }catch(error){
        console.log(error)
        res.status(500).send({
            succeess:false,
            message: 'Error in delete resturant',
            error

        })
    }
}


module.exports = {createResturantController, getAllResturantController, getResturantByIdController, deleteResturantController, updateResturantController};