const Users = require("../models/user")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const sendEmail = require("../utils/email")
const { signupTemplete, resetPasswordTemplete }= require("../utils/emailTemplete")
const otp_generator = require("otp-generator")



exports.register = async(req, res)=>{
    try{
        const { fullName, email, password, confirmPassword } = req.body // take in the user request 

        // find the user through email and check if that user already exist 
        const user = await Users.findOne({email:email.toLowerCase()}) 

        if(user){                                                           
            return res.status(400).json({message:`User with Email: ${email} already exist`})
        }

        // check if the user input the correct password 
        if(password != confirmPassword){
            return res.status(400).json({
                message:"confirm password does not match"
            })
        }

        // generating a salt then hashing the password
        const saltRounds = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, saltRounds)

        // generating otp
        const otp = otp_generator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets:false, specialChars:false})

        const otpExpiryAt = new Date(Date.now() + 5 * 60 * 1000)

        const data = {
            fullName,
            email:email.toLowerCase(),
            password:hashPassword,
            otp,
            otpExpiryAt
        }
        
        const newUser = await Users.create(data);


        const emailSend ={
            fullName:newUser.fullName,
            email:newUser.email,
            subject:"Email Verification",
            htmlContent:signupTemplete(newUser.fullName, newUser.otp, newUser.otpExpiryAt,)

        }

        await sendEmail(emailSend)

        const userRespond = {
            fullName:newUser.fullName,
            email:newUser.email,
            otp:newUser.otp,
            otpExpiryAt:newUser.otpExpiryAt
        }

        return res.status(201).json({message: "User successufully create account", data:userRespond})

    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}

exports.sendOtp = async(req, res)=>{
    try{
        const { email } = req.body
        const user = await Users.findOne({email:email.toLowerCase()})

        if(!user){
            return res.status(404).json({message:"User not found"})
        }

        const otp = otp_generator.generate(6, {lowerCaseAlphabets:false, upperCaseAlphabets:false, specialChars:false})

        const otpExpiryAt = new Date(Date.now() + 5 * 60 * 1000)

        user.otp = otp
        user.otpExpiryAt = otpExpiryAt
        await user.save()

        const emailSend ={
            fullName:user.fullName,
            email:user.email,
            subject:"Email Verification",
            htmlContent:signupTemplete(user.fullName, otp, otpExpiryAt)

        }

        await sendEmail(emailSend)

        return res.status(200).json({message:"Otp successfully sent"})

    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}

exports.verifyEmail = async(req, res)=>{
    try{
        const { email, otp } = req.body

        const date = new Date()

        const user = await Users.findOne({email:email.toLowerCase()})

        if(!user){
            return res.status(404).json({message:`User not found`})
        }

        if(user.otp != otp){
            return res.status(400).json({message:`invalid Otp`})
        }

        if (user.otpExpiryAt < date){
             return res.status(400).json({message:"Otp  has expired"})
        }

        user.isVerified = true
        user.otp = null
        user.otpExpiryAt = null

        await user.save()

        return res.status(200).json({message:"Email successfully verified"})


    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}


exports.login = async(req, res)=>{
    try{
        const { email, password} = req.body
        const user = await Users.findOne({email:email.toLowerCase()})
        if(!user){
            return res.status(404).json({message:"User not found"})
        }

        const isPassword = await bcrypt.compare(password, user.password)

        if(!isPassword){
            return res.status(400).json({message:"Invalid email or password"})
        }

        if(user.isVerified == false){
            return res.status(400).json({message:"User not verified"})
        }

        const payload = {
            id: user._id,
            email:user.email
        }

        const token = await jwt.sign(payload, process.env.JWT_SECRET, {expiresIn:"30mins"})

        const userRespond = {
            fullName:user.fullName,
            email:user.email
        }

        res.status(200).json({message:"User login Successfully", data:userRespond, token})

    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}
exports.forgotPassword = async(req, res)=>{
    try{
        const { email } = req.body // take in the email
        const user = await Users.findOne({email:email.toLowerCase()})
        if(!user){                                                   // checks if the user exist
            return res.status(404).json({message:"User not found"})
        }

        // Generate an otp 
        const otp = otp_generator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets:false, specialChars:false})

        // set an the expiring time of the otp to 5min
        const otpExpiryAt = new Date(Date.now() + 5 * 60 * 1000)


         const emailSend ={
            fullName:user.fullName,
            email:user.email,
            subject:"Reset Password",
            htmlContent:resetPasswordTemplete(user.fullName, otp, otpExpiryAt)

        }

        user.otp = otp,
        user.otpExpiryAt = otpExpiryAt,
        await sendEmail(emailSend)
        await user.save()
    

        return res.status(200).json({message:"succefully forgot password"})


    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}

exports.resetPassword = async(req, res)=>{
    try{
        const {email, otp, newPassword, confirmPassword } = req.body

        const date = Date.now()

        const user = await Users.findOne({email:email.toLowerCase()})
        if(!user){                                                   // checks if the user exist
            return res.status(404).json({message:"User not found"})
        }

        if(newPassword != confirmPassword){
            return res.status(400).json({message:"Password does not match"})
        }

        if(user.otp != otp){
            return res.status(400).json({message:`invalid Otp`})
        }

        
        if (user.otpExpiryAt < date){
             return res.status(400).json({message:"Otp  has expired"})
        }

        const saltRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds)

        user.password = hashedPassword
        user.otp = null
        user.otpExpiryAt = null
        await user.save()

        return res.status(200).json({message:"successfully reset password verified"})


    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}

exports.changePassword = async (req, res)=>{
    try {
        const {id, email} = req.user
        const {oldPassword,  newPassword, confirmPassword} = req.body
        const user = await Users.findById(id)

        if(newPassword !== confirmPassword){
            return res.status(400).json({
                message: `Password does not match`
            })
        }
        
        const verifyPassword = await bcrypt.compare(oldPassword, user.password)

        if(verifyPassword == false){
            return res.status(400).json({
                message: `Incorrect Password`
            })
        }

        const saltedRounds = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds);

        user.password = hashedPassword
        await user.save()

        res.status(200).json({
            message: `Password changed successfully`
        })


    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}


exports.getAuthUsers = async(req, res)=>{
    try{
        const{ id } = req.user
        const user = await Users.findById(id)

        if (!user){
            return res.status(404).json({message:"User not found"})
        }

        const userResponse = {
            fullName:user.fullName,
            email:user.email
        }


        res.status(200).json({
            message:"User found", data:userResponse
        })

    
    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }
}





