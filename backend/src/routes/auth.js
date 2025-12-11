const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser, verifyEmail, resendOTP, forgotPassword, changePassword, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);

// Protected routes
router.get('/me', authenticate, getCurrentUser);
router.post('/verify-email', authenticate, verifyEmail);
router.post('/resend-otp', authenticate, resendOTP);
router.post('/change-password', authenticate, changePassword);
router.put('/profile', authenticate, updateProfile);

module.exports = router;