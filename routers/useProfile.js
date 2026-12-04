const router = require('express').Router();

const upload = require("../middleware/multer/multer")

const { onboardUserValidation } = require("../middleware/validations/userProfileValidation")

const {  getProfile, onboardUser, profilePicture} = require('../controllers/userProfileController')

const { authenticate } = require('../middleware/authorization')




router.get('/api/users/profile', authenticate, getProfile)

router.patch('/api/users/profile', onboardUserValidation, authenticate, onboardUser)

router.patch('/api/users/profile-picture', authenticate, upload.single("profilePicture"), profilePicture)


module.exports = router