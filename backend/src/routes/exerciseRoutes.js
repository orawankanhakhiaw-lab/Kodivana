const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
    getExerciseById,
    getExercisesByLesson,
    submitExercise
} = require("../controllers/exerciseController");

const {
    chatWithAI
} = require("../controllers/aiController");

// ดึงรายการ Exercise ของบทเรียน
router.get("/lessons/:id/exercises", getExercisesByLesson);

// ดึง Exercise ตาม id
router.get("/exercises/:id", getExerciseById);
router.post("/exercises/:id/submit", submitExercise);

router.post("/ai/chat", authMiddleware, chatWithAI);

module.exports = router;