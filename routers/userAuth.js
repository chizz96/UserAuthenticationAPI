const router = require('express').Router();

const { register, login, verifyEmail, forgotPassword, resetPassword, changePassword, sendOtp, getAuthUsers} = require('../controllers/userAuthController')

const {registerValidation, sendOtpValidation, verifyEmailValidation, loginValidation, forgotPasswordValidation, resetPasswordValidation, changePasswordValidation} = require('../middleware/validations/userAuthValidation')

const { authenticate } = require('../middleware/authorization')

router.post('/api/auth/register',registerValidation, register)



router.post('/api/auth/verify-email', verifyEmailValidation, verifyEmail)

router.post('/api/auth/send-otp', sendOtpValidation, sendOtp)

router.post('/api/auth/login', loginValidation, login)

router.post("/api/auth/forgot-password", forgotPasswordValidation, forgotPassword);

router.post("/api/auth/reset-password",resetPasswordValidation, resetPassword)

router.post("/api/auth/changed-password", changePasswordValidation, authenticate, changePassword)

router.get('/api/auth/me', authenticate, getAuthUsers)







module.exports = router