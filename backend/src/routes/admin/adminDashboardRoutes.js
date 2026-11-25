
const express = require("express");

const router = express.Router();

const {
    getDashboardSummary,
    getDashboardLessons,
    getLessonsByLanguage,
    getExercisesByLanguage,
    getTestCasesByLanguage,
    getMembers,
    deleteMember,
    getActivityLogs
} = require("../../controllers/admin/adminDashboardController");

// Dashboard
router.get("/", getDashboardSummary);

// Activity Logs
router.get("/activity-logs", getActivityLogs);

// Lessons
router.get("/lessons", getDashboardLessons);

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
