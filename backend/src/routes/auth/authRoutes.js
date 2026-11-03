
const express = require("express");
const multer = require("multer");

const router = express.Router();

const authController =
    require("../../controllers/auth/authController");

// รับรูปโปรไฟล์เป็นตัวเลือก ไม่บังคับให้อัปโหลด
const uploadProfileImage = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (allowedTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        cb(new Error("รองรับเฉพาะไฟล์ JPG, PNG และ WEBP"));
    },
});



// Register

router.post(
    "/register",
    uploadProfileImage.single("profile_image"),
    authController.register
);


// Verify Email

router.post(
    "/verify-email",
    authController.verifyEmail
);


// Resend OTP

router.post(
    "/resend-otp",
    authController.resendOtp
);


// Login

router.post(
    "/login",
    authController.login
);


// Heartbeat

router.post(
    "/heartbeat",
    authController.heartbeat
);


module.exports = router;