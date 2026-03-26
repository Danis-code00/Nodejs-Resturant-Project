const JWT = require('jsonwebtoken');

module.exports = async (req, res, next) =>{
    try{
        //get token
        const authHeader = req.headers["authorization"]
        if(!authHeader) return res.status(401).send({ success: false, message: 'No auth token provided' })
        const token = authHeader.split(" ")[1]
        JWT.verify(token, process.env.JWT_SECRET,(err,decode) => {
            if(err){
                return res.status(401).send({
                    success:false,
                    message:'Un-Authorized User'
                })
            }else{
                req.user = decode;
                next();
            }
        })


    }catch(error){
        console.log(error)
        res.status(500).send({
            success:false,
            message: "Please provide auth token",
            error
        })
    }
}