const express = require('express');
const colors = require('colors');
const cors = require("cors");
const app = express();
const morgan = require("morgan");
const dotenv = require('dotenv');
const { connect } = require('mongoose');
const connectDb = require('./config/db');


// dot env config
dotenv.config();

//DB connection
connectDb();

//Middle wear
app.use(cors());
app.use(express.json())
app.use(morgan('dev'))

app.use((req, res, next) => {
  console.log('Incoming:', req.method, req.url);
  next();
});

//route
// http://localhost:8080
app.use('/api/v1/test', require("./routes/testRoutes"));
app.use('/api/v1/auth', require("./routes/authRoutes"));
app.use('/api/v1/user', require ("./routes/userRoutes"));
app.use('/api/v1/resturants', require ("./routes/resturantRoutes"));
app.use('/api/v1/category', require ("./routes/categoryRoutes"));
app.use('/api/v1/food', require ("./routes/foodRoutes"));


app.get('/', (req,res)=>{
    return res.status(200).send("<h1>Welcom to food Server App API based project</h1>");
})

// Port 
const PORT = process.env.PORT || 8080;

// listen
app.listen(PORT,() =>{
    console.log(`Server running on ${PORT}`.white.bgCyan);
});