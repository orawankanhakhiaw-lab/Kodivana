
const express = require("express");

const router = express.Router();

const adminExerciseController = require(
    "../../controllers/admin/adminExerciseController"
);

const uploadExerciseImage = require(
    "../../middleware/uploadExerciseImage"
);

router.get(
    "/",
    adminExerciseController.getAllExercises
);

router.post(
    "/",
    uploadExerciseImage.single("expected_output_image"),
    adminExerciseController.createExercise
);

router.put(
    "/:id",
    uploadExerciseImage.single("expected_output_image"),
    adminExerciseController.updateExercise
);

router.delete(
    "/:id",
    adminExerciseController.deleteExercise
);

module.exports = router;
