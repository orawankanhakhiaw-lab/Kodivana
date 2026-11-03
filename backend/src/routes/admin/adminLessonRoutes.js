
const express = require("express");

const router = express.Router();

const adminLessonController =
    require("../../controllers/admin/adminLessonController");

const uploadLessonImage =
    require("../../middleware/uploadLessonImage");

router.get(
    "/",
    adminLessonController.getAllLessons
);

router.post(
    "/",
    uploadLessonImage.any(),
    adminLessonController.createLesson
);

router.put(
    "/:id",
    uploadLessonImage.any(),
    adminLessonController.updateLesson
);

router.delete(
    "/:id",
    adminLessonController.deleteLesson
);

module.exports = router;

