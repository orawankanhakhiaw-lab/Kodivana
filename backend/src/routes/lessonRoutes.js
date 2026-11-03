const express = require("express");
const router = express.Router();

const {
    getLessonsByCategory
} = require("../controllers/lessonController");

// GET /api/categories/:id/lessons
router.get("/categories/:id/lessons", getLessonsByCategory);

module.exports = router;