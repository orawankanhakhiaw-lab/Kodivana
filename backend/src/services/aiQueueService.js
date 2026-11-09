
const crypto = require("crypto");
const pool = require("../config/db");
const { askAI } = require("./aiService");

// ==========================================
// 1. QUEUE SETTINGS
// ==========================================

// จำนวน AI Requests ที่ประมวลผลพร้อมกัน
const MAX_CONCURRENT_JOBS = 5;

// จำกัดเวลาประมวลผลต่อครั้ง
const AI_JOB_TIMEOUT_MS = 30000;

// เก็บงานที่เสร็จแล้วไว้ 1 ชั่วโมง
const JOB_RETENTION_MS = 60 * 60 * 1000;

// จำกัดจำนวนงานที่รอคิว
const MAX_PENDING_JOBS = 100;

// กรณี AI ทำงานเสร็จก่อน submitController
// บันทึก aiRequestId ลงฐานข้อมูล
const SAVE_RETRY_DELAY_MS = 250;
const SAVE_RETRY_ATTEMPTS = 40;

// ==========================================
// 2. IN-MEMORY STORAGE
// ==========================================

const jobs = new Map();

const pendingQueue = [];

let activeJobs = 0;

// ==========================================
// 3. ERROR HELPERS
// ==========================================

function createQueueError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function getErrorMessage(error) {
    if (
        error?.code === "AI_TIMEOUT" ||
        error?.code === "AI_JOB_TIMEOUT"
    ) {
        return "AI ใช้เวลาประมวลผลเกิน 30 วินาที";
    }

    if (
        error?.code === "AI_QUOTA_EXCEEDED" ||
        error?.code === "AI_REQUEST_TOKEN_LIMIT"
    ) {
        return error.message;
    }

    if (error?.code === "AI_EMPTY_RESPONSE") {
        return "AI ไม่สามารถสร้างคำแนะนำได้";
    }

    return "ไม่สามารถสร้างคำแนะนำ AI ได้ กรุณาลองใหม่";
}

function wait(ms) {
    return new Promise((resolve) =>
        setTimeout(resolve, ms)
    );
}

// ==========================================
// 4. CREATE JOB
// ==========================================

function createJob({
    userId,
    exerciseId,
    exerciseType,
    language,
    prompt,
    deferred = false
}) {
    const numericUserId = Number(userId);
    const numericExerciseId = Number(exerciseId);

    if (
        !Number.isSafeInteger(numericUserId) ||
        numericUserId <= 0
    ) {
        throw createQueueError(
            "INVALID_USER",
            "ข้อมูลผู้ใช้ไม่ถูกต้อง"
        );
    }

    if (
        !Number.isSafeInteger(numericExerciseId) ||
        numericExerciseId <= 0
    ) {
        throw createQueueError(
            "INVALID_EXERCISE",
            "ข้อมูลแบบฝึกหัดไม่ถูกต้อง"
        );
    }

    if (
        !["basic", "challenge"].includes(exerciseType)
    ) {
        throw createQueueError(
            "INVALID_EXERCISE_TYPE",
            "ประเภทแบบฝึกหัดไม่ถูกต้อง"
        );
    }

    if (
        typeof prompt !== "string" ||
        !prompt.trim()
    ) {
        throw createQueueError(
            "INVALID_PROMPT",
            "ไม่พบ Prompt สำหรับ AI"
        );
    }

    if (
        pendingQueue.length + Array.from(jobs.values()).filter(item => item.deferred).length >= MAX_PENDING_JOBS
    ) {
        throw createQueueError(
            "AI_QUEUE_FULL",
            "ระบบ AI มีคำขอรอคิวจำนวนมาก กรุณาลองใหม่"
        );
    }

    const now = Date.now();

    const job = {
        id: crypto.randomUUID(),

        userId: numericUserId,
        exerciseId: numericExerciseId,
        exerciseType,
        language: language || null,

        prompt,

        status: "pending",
        feedback: "",
        error: null,

        attempts: 0,

        createdAt: now,
        updatedAt: now,
        completedAt: null
    };

    jobs.set(job.id, job);

    if (!deferred) pendingQueue.push(job.id);
    job.deferred = deferred;

    // เริ่มทำงานโดยไม่บล็อก HTTP Response
    if (!deferred) setImmediate(processQueue);

    return getPublicJob(job);
}

// ==========================================
// 5. PUBLIC JOB DATA
// ==========================================

// ไม่ส่ง Prompt กลับไปยัง Frontend

function getPublicJob(job) {
    if (!job) {
        return null;
    }

    return {
        id: job.id,
        exerciseId: job.exerciseId,

        status: job.status,
        feedback: job.feedback,
        error: job.error,

        attempts: job.attempts,

        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt
    };
}

// ==========================================
// 6. GET JOB STATUS
// ==========================================

function getJob(jobId, userId) {
    const job = jobs.get(String(jobId));

    if (
        !job ||
        job.userId !== Number(userId)
    ) {
        return null;
    }

    return getPublicJob(job);
}

// ==========================================
// 7. TIMEOUT HELPER
// ==========================================

async function runWithTimeout(task) {
    let timeoutId;

    const timeoutPromise = new Promise(
        (_, reject) => {
            timeoutId = setTimeout(() => {
                reject(
                    createQueueError(
                        "AI_JOB_TIMEOUT",
                        "AI ใช้เวลาประมวลผลเกิน 30 วินาที"
                    )
                );
            }, AI_JOB_TIMEOUT_MS);
        }
    );

    try {
        return await Promise.race([
            task(),
            timeoutPromise
        ]);
    } finally {
        clearTimeout(timeoutId);
    }
}

// ==========================================
// 8. SAVE AI RESULT TO USER PROGRESS
// ==========================================

// บันทึกผล AI ลง submitted_codes
// โดยอัปเดตเฉพาะ Exercise ที่มี aiRequestId
// ตรงกับ Job ปัจจุบันเท่านั้น
//
// ป้องกัน Job เก่าเขียนทับผลคำตอบใหม่

async function saveJobResult(job, finishedAttempt) {
    const update = {
        aiStatus: job.status,

        aiFeedback:
            job.status === "completed"
                ? job.feedback
                : "",

        aiError:
            job.status === "failed"
                ? job.error
                : ""
    };

    for (
        let attempt = 1;
        attempt <= SAVE_RETRY_ATTEMPTS;
        attempt++
    ) {
        // ป้องกันการบันทึกผลจากรอบ Retry เก่า
        if (
            job.attempts !== finishedAttempt ||
            job.status !== update.aiStatus
        ) {
            return false;
        }

        try {
            const result = await pool.query(
                `
                UPDATE user_progress AS up
                SET submitted_codes = jsonb_set(
                    up.submitted_codes,
                    ARRAY[$3::text],
                    (
                        up.submitted_codes
                        -> $3::text
                    ) || $5::jsonb,
                    false
                )
                FROM exercises AS e
                WHERE up.user_id = $1
                  AND e.id = $2
                  AND up.lesson_id = e.lesson_id
                  AND (
                      up.submitted_codes
                      -> $3::text
                      ->> 'aiRequestId'
                  ) = $4
                `,
                [
                    job.userId,
                    job.exerciseId,
                    String(job.exerciseId),
                    job.id,
                    JSON.stringify(update)
                ]
            );

            if (result.rowCount > 0) {
                return true;
            }

            // ตรวจสอบว่ามี Job ใหม่มาแทนที่หรือยัง
            const current = await pool.query(
                `
                SELECT
                    up.submitted_codes
                    -> $3::text
                    ->> 'aiRequestId'
                    AS current_job_id

                FROM user_progress AS up

                JOIN exercises AS e
                    ON e.lesson_id = up.lesson_id

                WHERE up.user_id = $1
                  AND e.id = $2
                `,
                [
                    job.userId,
                    job.exerciseId,
                    String(job.exerciseId)
                ]
            );

            const currentJobId =
                current.rows[0]?.current_job_id;

            // หาก Job ID เปลี่ยนแล้ว
            // ไม่ต้องบันทึกผลของ Job เก่า
            if (
                currentJobId &&
                currentJobId !== job.id
            ) {
                return false;
            }

        } catch (error) {
            console.error(
                "Save AI Feedback Error:",
                job.id,
                error
            );
        }

        // รอให้ submitController
        // บันทึก aiRequestId ก่อนลองใหม่
        if (attempt < SAVE_RETRY_ATTEMPTS) {
            await wait(SAVE_RETRY_DELAY_MS);
        }
    }

    console.warn(
        "AI result was not saved to progress:",
        job.id
    );

    return false;
}

// ==========================================
// 9. PROCESS ONE JOB
// ==========================================

async function processJob(job) {
    job.status = "processing";
    job.error = null;
    job.feedback = "";
    job.attempts++;
    job.updatedAt = Date.now();

    try {
        const feedback = await runWithTimeout(
            () =>
                askAI(job.prompt, {
                    userId: job.userId,

                    exerciseId:
                        job.exerciseId,

                    exerciseType:
                        job.exerciseType,

                    usageType: "feedback",

                    language: job.language
                })
        );

        job.feedback = feedback;
        job.status = "completed";
        job.error = null;
        job.completedAt = Date.now();

    } catch (error) {
        console.error(
            "AI Queue Job Error:",
            job.id,
            error
        );

        job.status = "failed";
        job.error = getErrorMessage(error);
        job.completedAt = Date.now();

    } finally {
        job.updatedAt = Date.now();

        // บันทึกผลลงฐานข้อมูล
        // โดยไม่บล็อกการทำงานของ Queue
        // หรือ API สำหรับติดตามสถานะ

        void saveJobResult(
            job,
            job.attempts
        ).catch((error) => {
            console.error(
                "Unexpected AI Feedback Save Error:",
                job.id,
                error
            );
        });
    }
}

// ==========================================
// 10. PROCESS QUEUE
// ==========================================

function processQueue() {
    while (
        activeJobs < MAX_CONCURRENT_JOBS &&
        pendingQueue.length > 0
    ) {
        const jobId = pendingQueue.shift();

        const job = jobs.get(jobId);

        if (
            !job ||
            job.status !== "pending"
        ) {
            continue;
        }

        activeJobs++;

        processJob(job)
            .catch((error) => {
                console.error(
                    "Unexpected AI Queue Error:",
                    error
                );
            })
            .finally(() => {
                activeJobs--;

                setImmediate(processQueue);
            });
    }
}

// ==========================================
// 11. RETRY FAILED JOB
// ==========================================

function retryJob(jobId, userId) {
    const job = jobs.get(String(jobId));

    if (
        !job ||
        job.userId !== Number(userId)
    ) {
        throw createQueueError(
            "AI_JOB_NOT_FOUND",
            "ไม่พบคำขอ AI"
        );
    }

    if (
        job.status === "pending" ||
        job.status === "processing"
    ) {
        throw createQueueError(
            "AI_JOB_IN_PROGRESS",
            "AI กำลังประมวลผลคำขอนี้อยู่"
        );
    }

    if (job.status === "completed") {
        return getPublicJob(job);
    }

    if (
        pendingQueue.length + Array.from(jobs.values()).filter(item => item.deferred).length >= MAX_PENDING_JOBS
    ) {
        throw createQueueError(
            "AI_QUEUE_FULL",
            "ระบบ AI มีคำขอรอคิวจำนวนมาก กรุณาลองใหม่"
        );
    }

    job.status = "pending";
    job.error = null;
    job.feedback = "";
    job.completedAt = null;
    job.updatedAt = Date.now();

    pendingQueue.push(job.id);

    setImmediate(processQueue);

    return getPublicJob(job);
}

// ==========================================
// 12. CLEANUP OLD JOBS
// ==========================================

function cleanupOldJobs() {
    const now = Date.now();

    for (const [jobId, job] of jobs) {
        if (
            !job.deferred && job.status !== "completed" &&
            job.status !== "failed"
        ) {
            continue;
        }

        if (
            now - job.updatedAt >
            JOB_RETENTION_MS
        ) {
            jobs.delete(jobId);
        }
    }
}

// ทำความสะอาดทุก 10 นาที
const cleanupTimer = setInterval(
    cleanupOldJobs,
    10 * 60 * 1000
);

// ไม่ให้ Timer ขัดขวางการปิด Node.js
cleanupTimer.unref?.();

// ==========================================
// 13. QUEUE STATISTICS
// ==========================================

function getQueueStats() {
    return {
        activeJobs,
        pendingJobs: pendingQueue.length,
        totalJobs: jobs.size,

        maxConcurrentJobs:
            MAX_CONCURRENT_JOBS
    };
}

// ==========================================
// 14. EXPORT
// ==========================================

function startJob(jobId, userId) {
    const job = jobs.get(String(jobId));
    if (!job || job.userId !== Number(userId) || !job.deferred) return;
    job.deferred = false;
    pendingQueue.push(job.id);
    setImmediate(processQueue);
}

module.exports = {
    startJob,
    createJob,
    getJob,
    retryJob,
    getQueueStats
};
