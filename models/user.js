const mongoose = require('mongoose')


const userSchema = mongoose.Schema({
    fullName:{
        type: String,
        require: true
    },
    
    email:{
        type:String,
        require:true,
        unique:true
    },
    password:{
        type:String,
        require:true,
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    otp:{
        type:String,
        default:null
    },
    otpExpiryAt:{
        type:Date
    },

    phoneNumber:{
        type:String,
        unique:true,
        require:true
    },
    gender:{
        type:String,
        enum:['male', 'female'],
    },
    dateOfBirth:{
        type:Date,
        require:true
    },
    profilePicture:{

        profilePictureUrl:{
            type:String,
        },
        profilePictureId:{
            type:String, 
        }
    },
    onboarding:{
        type:String,
        enum:['profileComplete', 'profileIncomplete'],
        default:'profileIncomplete'
    },

},{
    timestamps:true
})

const Users = mongoose.model('Users', userSchema)

module.exports = Users