const express = require("express");

const router = express.Router();

const {
    getCategories,
    getCoursePreviews,
    getCoursePreviewLessons
} = require("../controllers/categoryController");

router.get("/", getCategories);
router.get("/preview", getCoursePreviews);
router.get("/preview/:id/lessons", getCoursePreviewLessons);

module.exports = router;