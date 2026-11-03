const express = require("express");

const router = express.Router();

const progressController =
    require("../controllers/progressController");


router.get(
    "/:user_id",
    progressController.getUserProgress
);


router.post(
    "/complete",
    progressController.completeLesson
);


module.exports = router;