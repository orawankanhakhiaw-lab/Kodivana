const express = require('express');
const multer = require('multer');
const router = express.Router();
const authController = require('../../controllers/auth/authController');
const resetController = require('../../controllers/auth/passwordResetController');
const uploadProfileImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(null, true);
        cb(new Error('รองรับเฉพาะไฟล์ JPG, PNG และ WEBP'));
    }
});
router.post('/register', uploadProfileImage.single('profile_image'), authController.register);
router.post('/verify-email', authController.verifyEmail);
router.post('/resend-otp', authController.resendOtp);
router.post('/login', authController.login);
router.post('/login/admin-otp', authController.verifyAdminLoginOtp);
router.post('/heartbeat', authController.heartbeat);
router.post('/forgot-password', resetController.forgotLimiter, resetController.forgotPassword);
router.post('/reset-password', resetController.resetLimiter, resetController.resetPassword);
module.exports = router;
