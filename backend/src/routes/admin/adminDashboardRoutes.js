
const express = require("express");

const router = express.Router();

const {
    getDashboardSummary,
    getDashboardLessons,
    getLessonsByLanguage,
    getExercisesByLanguage,
    getTestCasesByLanguage,
    getMembers,
    deleteMember
} = require("../../controllers/admin/adminDashboardController");

// Dashboard
router.get("/", getDashboardSummary);

// Lessons
router.get(
    "/lessons",
    getDashboardLessons
);

router.get(
    "/lessons/:language",
    getLessonsByLanguage
);

// Exercises
router.get(
    "/exercises/:language",
    getExercisesByLanguage
);

// Test Cases
router.get(
    "/testcases/:language",
    getTestCasesByLanguage
);

// Members
router.get(
    "/users",
    getMembers
);

// Delete Member

router.delete(
    "/users/:id",
    deleteMember
);

module.exports = router;

