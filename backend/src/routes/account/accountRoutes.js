
const express = require("express");

const router = express.Router();

const accountController =
    require("../../controllers/account/accountController");


const multer = require("multer");

const uploadProfileImage = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024,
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

// =========================================================
// Update User Name
// =========================================================

router.put(
    "/:id/name",
    accountController.updateName
);

// เพิ่มหรือเปลี่ยนรูปโปรไฟล์
router.put(
    "/:id/profile-image",
    uploadProfileImage.single("profile_image"),
    accountController.updateProfileImage
);

// ลบรูปโปรไฟล์
router.delete(
    "/:id/profile-image",
    accountController.removeProfileImage
);


module.exports = router;

