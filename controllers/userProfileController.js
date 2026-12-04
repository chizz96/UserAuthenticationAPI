const Users = require("../models/user")
const cloudinary = require("../config/cloudinary")
const fs = require("fs")


exports.getProfile = async(req, res)=>{
    try{
        const { id } = req.user

        const user = await Users.findById(id)

        if (!user){
            return res.status(404).json({message:"User not found"})

        }

        const userProfile ={
            phoneNumber: user.phoneNumber,
            gender: user.gender,
            dateOfBirth: user.dateOfBirth,
            profilePicture: user.profilePicture.profilePictureUrl
            
        }

        return res.status(200).json({message:"User found", data:userProfile})

    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }

}


exports.onboardUser = async(req,res)=>{
    try{
        const { id } = req.user
        const { phoneNumber, gender, dateOfBirth } = req.body

        const user = await Users.findById(id)

        if (!user){
            return res.status(404).json({message:"User not found"})
        }

        if(phoneNumber){
            const userPhoneNumber = await Users.findOne({phoneNumber:phoneNumber})

            if(userPhoneNumber){
                return res.status(400).json({message:"Phone number already exist"})
            }
            
        }
       
        if (phoneNumber !== undefined) user.phoneNumber = phoneNumber
        if (gender !== undefined) user.gender = gender
        if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth


        user.onboarding = "profileComplete"

        const onboardUser = await Users.findByIdAndUpdate(id, user, {new:true})


        const userResponse = {
            phoneNumber:onboardUser.phoneNumber,
            gender:onboardUser.gender,
            dateOfBirth:onboardUser.dateOfBirth,
        }


       return res.status(200).json({
            message:"successfully onboarded a user", data:userResponse
        })


    }catch(error){
        return res.status(500).json({
            error:error.message
          })
    }

}


exports.profilePicture = async(req, res)=>{
    try{
        const { id } = req.user

        const file = req.file

        const user = await Users.findById(id)

        if(!user){
            if(file){
                fs.unlinkSync(file.path)
            }
            return res.status(404).json({message:"User not found"})
        }

        if (file){
            if(user.profilePicture.profilePictureId){
                await cloudinary.uploader.destroy(user.profilePicture.profilePictureId)

            }
            const result = await cloudinary.uploader.upload(file.path)
            user.profilePicture.profilePictureUrl = result.secure_url
            user.profilePicture.profilePictureId = result.public_id
        }    
        
        await Users.findByIdAndUpdate(id, user, {new:true})

        
        fs.unlinkSync(file.path)

        return res.status(200).json({message:"Successfully updated profile picture"})

        
    }catch(error){
        if(error){
            if(req.file){
                fs.unlinkSync(req.file.path)
            }
        }
        return res.status(500).json({
            error:error.message
          })
    }
}