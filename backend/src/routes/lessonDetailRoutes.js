const express = require("express");
const router = express.Router();

const {
    getLessonById
} = require("../controllers/lessonDetailController");

// GET /api/lessons/:id
router.get("/lessons/:id", getLessonById);

module.exports = router;