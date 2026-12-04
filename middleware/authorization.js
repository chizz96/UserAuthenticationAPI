const jwt = require("jsonwebtoken")
const Users = require("../models/user")


exports.authenticate = async(req, res, next)=>{
    try{
        const authHeader = req.headers.authorization

        if(!authHeader){
            return res.status(404).json({message:"Authoruzation token not found"})
        }

        const token = authHeader.split(" ")[1]

        const decodeToken = await jwt.verify(token, process.env.JWT_SECRET)

        const user = await Users.findById(decodeToken.id)

        if(!user){
            return res.status(404).json({message:"Auth failed: User not found"})
        }

        req.user = decodeToken
        next()
    }catch (error) {
        if(error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError){
           return res.status(400).json({message: `Session expired, please login again`}) 
        }
        res.status(500).json({
            message: error.message
        })
    }
}


