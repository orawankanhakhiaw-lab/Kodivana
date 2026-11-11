const express = require("express");
const pool = require("../config/db");

const router = express.Router();

const submitController = require("../controllers/submitController");
const authMiddleware = require("../middleware/authMiddleware");

const {
    getJob,
    retryJob
} = require("../services/aiQueueService");

// ส่งตรวจด้วย Rule Engine
router.post(
    "/",
    authMiddleware,
    submitController.submitCode
);

// ขอคำแนะนำ AI เมื่อผู้เรียนกดปุ่ม
router.post(
    "/ai",
    authMiddleware,
    submitController.requestAIFeedback
);

function formatJob(job) {
    return {
        aiRequestId: job.id,
        exerciseId: job.exerciseId,
        aiStatus: job.status,
        aiFeedback: job.feedback,
        aiError: job.error,
        attempts: job.attempts,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt
    };
}

// ติดตามสถานะ AI
router.get(
    "/ai/:jobId",
    authMiddleware,
    (req, res) => {
        try {
            const job = getJob(req.params.jobId, req.user.id);

            if (!job) {
                return res.status(404).json({
                    message: "ไม่พบคำขอ AI หรือไม่มีสิทธิ์เข้าถึง"
                });
            }

            return res.json(formatJob(job));
        } catch (error) {
            console.error("Get AI Job Status Error:", error);

            return res.status(500).json({
                message: "ไม่สามารถตรวจสอบสถานะ AI ได้"
            });
        }
    }
);

// ลองขอ AI ใหม่เมื่อคำขอเดิมล้มเหลว
router.post(
    "/ai/:jobId/retry",
    authMiddleware,
    async (req, res) => {
        try {
            const previous = getJob(req.params.jobId, req.user.id);
            if (!previous) {
                return res.status(404).json({ message: "ไม่พบคำขอ AI หรือไม่มีสิทธิ์เข้าถึง" });
            }
            const visible = await pool.query(
                `SELECT 1 FROM exercises e
                 JOIN lessons l ON l.id = e.lesson_id
                 JOIN categories c ON c.id = l.category_id
                 WHERE e.id = $1 AND e.is_published AND l.is_published AND c.is_published`,
                [previous.exerciseId]
            );
            if (!visible.rowCount) {
                return res.status(404).json({ message: "ไม่พบแบบฝึกหัดหรือแบบฝึกหัดปิดให้บริการชั่วคราว" });
            }
            const job = retryJob(req.params.jobId, req.user.id);
            return res.json(formatJob(job));
        } catch (error) {
            console.error("Retry AI Job Error:", error);

            const status = {
                AI_JOB_NOT_FOUND: 404,
                AI_JOB_IN_PROGRESS: 409,
                AI_QUEUE_FULL: 503
            }[error.code] || 500;

            return res.status(status).json({
                message: status === 500
                    ? "ไม่สามารถส่งคำขอ AI อีกครั้งได้"
                    : error.message
            });
        }
    }
);

module.exports = router;