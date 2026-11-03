
const express = require("express");

const router = express.Router();

const adminTestCaseController = require("../../controllers/admin/adminTestCaseController");


// =====================================================
// GET ALL TEST CASES
// =====================================================

router.get(
    "/",
    adminTestCaseController.getAllTestCases
);


// =====================================================
// GET TEST CASES BY EXERCISE
// =====================================================

router.get(
    "/exercises/:exerciseId/testcases",
    adminTestCaseController.getTestCasesByExercise
);


// =====================================================
// CREATE MULTIPLE TEST CASES
// ต้องอยู่ก่อน /:id
// =====================================================

router.post(
    "/bulk",
    adminTestCaseController.createTestCasesBulk
);


// =====================================================
// CREATE ONE TEST CASE
// =====================================================

router.post(
    "/",
    adminTestCaseController.createTestCase
);


// =====================================================
// UPDATE TEST CASE
// =====================================================

router.put(
    "/:id",
    adminTestCaseController.updateTestCase
);


// =====================================================
// DELETE TEST CASE
// =====================================================

router.delete(
    "/:id",
    adminTestCaseController.deleteTestCase
);


module.exports = router;

