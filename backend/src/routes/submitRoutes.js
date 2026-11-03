
const express = require("express");

const router = express.Router();

const submitController = require(
    "../controllers/submitController"
);

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const {
    getJob,
    retryJob
} = require("../services/aiQueueService");

// ==========================================
// 1. SUBMIT CODE
// ==========================================

router.post(
    "/",
    authMiddleware,
    submitController.submitCode
);

// ==========================================
// 2. GET AI JOB STATUS
// ==========================================

function getAIJobStatus(req, res) {
    try {
        const job = getJob(
            req.params.jobId,
            req.user.id
        );

        if (!job) {
            return res.status(404).json({
                message:
                    "ไม่พบคำขอ AI หรือไม่มีสิทธิ์เข้าถึง"
            });
        }

        return res.json({
            aiRequestId: job.id,
            exerciseId: job.exerciseId,

            aiStatus: job.status,
            aiFeedback: job.feedback,
            aiError: job.error,

            attempts: job.attempts,

            createdAt: job.createdAt,
            updatedAt: job.updatedAt,
            completedAt: job.completedAt
        });

    } catch (error) {
        console.error(
            "Get AI Job Status Error:",
            error
        );

        return res.status(500).json({
            message:
                "ไม่สามารถตรวจสอบสถานะ AI ได้"
        });
    }
}

// ==========================================
// 3. RETRY AI JOB
// ==========================================

function retryAIJob(req, res) {
    try {
        const job = retryJob(
            req.params.jobId,
            req.user.id
        );

        return res.json({
            aiRequestId: job.id,
            exerciseId: job.exerciseId,

            aiStatus: job.status,
            aiFeedback: job.feedback,
            aiError: job.error,

            attempts: job.attempts,

            message:
                job.status === "completed"
                    ? "AI สร้างคำแนะนำเสร็จแล้ว"
                    : "ส่งคำขอ AI เข้าคิวอีกครั้งแล้ว"
        });

    } catch (error) {
        console.error(
            "Retry AI Job Error:",
            error
        );

        if (error.code === "AI_JOB_NOT_FOUND") {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.code === "AI_JOB_IN_PROGRESS") {
            return res.status(409).json({
                message: error.message
            });
        }

        if (error.code === "AI_QUEUE_FULL") {
            return res.status(503).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message:
                "ไม่สามารถส่งคำขอ AI อีกครั้งได้"
        });
    }
}

// ==========================================
// 4. ROUTES
// ==========================================

// เส้นทางเดิม
router.get(
    "/ai/:jobId",
    authMiddleware,
    getAIJobStatus
);

router.post(
    "/ai/:jobId/retry",
    authMiddleware,
    retryAIJob
);

// ==========================================
// 5. EXPORT
// ==========================================

module.exports = router;
