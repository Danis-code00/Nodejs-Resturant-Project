const mongoose = require('mongoose');

// function mongoose databasee connection

const connectDb = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log(`Connected to DataBase ${mongoose.connection.host} `.bgGreen)
    }catch(error){
        console.log(`DB error ${error}`.bgYellow)
    }
    
} ;

module.exports = connectDb;
