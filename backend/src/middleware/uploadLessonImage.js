const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/lessons");
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);

        const fileName =
            Date.now() + ext;

        cb(null, fileName);
    }
});

const uploadLessonImage = multer({
    storage
});

module.exports = uploadLessonImage;