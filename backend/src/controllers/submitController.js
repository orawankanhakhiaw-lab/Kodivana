const { randomUUID } = require("crypto");

const pool = require("../config/db");

const htmlJudge = require("../judges/html/judge");
const cssJudge = require("../judges/css/judge");

const {
    judgeJavaScript
} = require("../judges/javascript/judge");

const {
    createJob, getJob, startJob
} = require("../services/aiQueueService");

// ==========================================
// 1. HELPERS
// ==========================================

// รองรับข้อมูล submitted_codes รูปแบบเก่า
function normalizeSubmittedCodes(submittedCodes) {
    const normalized = {};

    for (const [id, value] of Object.entries(
        submittedCodes || {}
    )) {
        if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value)
        ) {
            normalized[id] = value;
        } else {
            normalized[id] = {
                code: value,
                passed: false
            };
        }
    }

    return normalized;
}

// ==========================================
// 2. SUBMIT CODE
// ==========================================

exports.submitCode = async (req, res) => {
    try {
        // ----------------------------------
        // 2.1 รับข้อมูลจาก Frontend และ JWT
        // ----------------------------------

        const {
            exercise_id,
            code
        } = req.body || {};

        const user_id = req.user?.id;

        if (
            !Number.isSafeInteger(Number(exercise_id)) ||
            Number(exercise_id) <= 0 ||
            typeof code !== "string"
        ) {
            return res.status(400).json({
                success: false,
                errors: [
                    "ข้อมูลแบบฝึกหัดหรือโค้ดไม่ถูกต้อง"
                ]
            });
        }

        if (!user_id) {
            return res.status(401).json({
                success: false,
                errors: [
                    "กรุณาเข้าสู่ระบบก่อนส่งคำตอบ"
                ]
            });
        }

        // ==================================
        // 3. โหลด Exercise
        // ==================================

        const exerciseResult = await pool.query(
            `
            SELECT
                exercises.*,
                categories.name AS language
            FROM exercises
            JOIN lessons
                ON exercises.lesson_id = lessons.id
            JOIN categories
                ON lessons.category_id = categories.id
            WHERE exercises.id = $1
              AND exercises.is_published AND lessons.is_published AND categories.is_published
            `,
            [exercise_id]
        );

        if (exerciseResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                errors: ["ไม่พบแบบฝึกหัดหรือแบบฝึกหัดปิดให้บริการชั่วคราว"]
            });
        }

        const exercise = exerciseResult.rows[0];

        const language = String(
            exercise.language || ""
        ).toLowerCase();

        // ==================================
        // 4. โหลด Test Cases
        // ==================================

        const testCasesResult = await pool.query(
            `
            SELECT *
            FROM test_cases
            WHERE exercise_id = $1
            ORDER BY id
            `,
            [exercise.id]
        );

        const testCases = testCasesResult.rows;

        // ==================================
        // 5. ตรวจคำตอบด้วย Rule Engine
        // ==================================

        const context = {
            exerciseId: exercise.id,
            userId: user_id,
            exerciseType: exercise.type
        };

        let result;

        switch (language) {
            case "html":
                result = await htmlJudge.check(
                    code,
                    testCases,
                    context
                );
                break;

            case "css":
                result = await cssJudge.check(
                    code,
                    testCases,
                    context
                );
                break;

            case "javascript":
                result = await judgeJavaScript(
                    code,
                    testCases,
                    context
                );
                break;

            default:
                return res.status(400).json({
                    success: false,
                    errors: [
                        `Judge not found for language: ${exercise.language}`
                    ]
                });
        }

        // ==================================
        // 6. เตรียมผลตรวจ
        // ==================================

        // เก็บ Prompt ไว้ฝั่ง Backend เท่านั้น
        const aiPrompt =
            typeof result.aiPrompt === "string"
                ? result.aiPrompt
                : null;

        const needsAI =
            result.success !== true &&
            Boolean(aiPrompt?.trim());

        const submissionId = randomUUID();
        const responseResult = {
            submissionId,
            success: result.success === true,
            score: result.score ?? 0,
            maxScore: result.maxScore ?? 5,

            errors: result.errors ?? [],
            diagnostics: result.diagnostics ?? [],

            totalConditions:
                result.totalConditions ?? 0,

            passedConditions:
                result.passedConditions ?? 0,

            failedConditions:
                result.failedConditions ?? 0,

            aiFeedback: "",

            aiRequestId: null,

            // ยังไม่สร้าง Job จนกว่า
            // จะบันทึก Progress สำเร็จ
            aiStatus: needsAI
                ? "available"
                : "not_required"
        };

        if (result.message) {
            responseResult.message = result.message;
        }

        // ==================================
        // 7. บันทึก Progress
        // ==================================

        // ใช้ Transaction เฉพาะงานฐานข้อมูล
        // ไม่เปิด Transaction ค้างไว้รอ AI

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // ป้องกันการส่งคำตอบพร้อมกัน
            // ของผู้ใช้คนเดียวกันในบทเรียนเดียวกัน
            await client.query(
                `
                SELECT pg_advisory_xact_lock(
                    $1::integer,
                    $2::integer
                )
                `,
                [
                    Number(user_id),
                    Number(exercise.lesson_id)
                ]
            );

            // --------------------------------
            // 7.1 โหลด Progress เดิม
            // --------------------------------

            const progressResult =
                await client.query(
                    `
                    SELECT
                        id,
                        completed,
                        completed_at,
                        submitted_codes
                    FROM user_progress
                    WHERE user_id = $1
                      AND lesson_id = $2
                    `,
                    [
                        user_id,
                        exercise.lesson_id
                    ]
                );

            const existingProgress =
                progressResult.rows[0] || null;

            const submittedCodes =
                normalizeSubmittedCodes(
                    existingProgress?.submitted_codes
                );

            // --------------------------------
            // 7.2 บันทึกผลของ Exercise
            // --------------------------------

            submittedCodes[String(exercise.id)] = {
                submissionId,
                code,

                passed:
                    responseResult.success === true,

                score: responseResult.score,

                maxScore:
                    responseResult.maxScore,

                totalConditions:
                    responseResult.totalConditions,

                passedConditions:
                    responseResult.passedConditions,

                failedConditions:
                    responseResult.failedConditions,

                errors: responseResult.errors,
                diagnostics: responseResult.diagnostics,

                aiFeedback: "",

                aiRequestId: null,

                aiStatus: needsAI
                    ? "available"
                    : "not_required"
            };

            // --------------------------------
            // 7.3 โหลด Exercise ทั้งบทเรียน
            // --------------------------------

            const exercisesResult =
                await client.query(
                    `
                    SELECT id
                    FROM exercises
                    WHERE lesson_id = $1 AND is_published
                    ORDER BY id
                    `,
                    [exercise.lesson_id]
                );

            const lessonExercises =
                exercisesResult.rows;

            // --------------------------------
            // 7.4 ตรวจสถานะจบบทเรียน
            // --------------------------------

            // คงเงื่อนไขเดิม:
            // ทุก Exercise ต้อง passed = true
            const lessonCompleted =
                lessonExercises.length === 0
                    ? true
                    : lessonExercises.every(
                        (item) =>
                            submittedCodes[
                                String(item.id)
                            ]?.passed === true
                    );

            // --------------------------------
            // 7.5 INSERT หรือ UPDATE
            // --------------------------------

            if (!existingProgress) {
                await client.query(
                    `
                    INSERT INTO user_progress (
                        user_id,
                        lesson_id,
                        completed,
                        completed_at,
                        submitted_codes
                    )
                    VALUES (
                        $1,
                        $2,
                        $3,
                        $4,
                        $5::jsonb
                    )
                    `,
                    [
                        user_id,
                        exercise.lesson_id,
                        lessonCompleted,

                        lessonCompleted
                            ? new Date()
                            : null,

                        JSON.stringify(
                            submittedCodes
                        )
                    ]
                );
            } else {
                await client.query(
                    `
                    UPDATE user_progress
                    SET
                        completed = $1,

                        completed_at =
                            CASE
                                WHEN $1 = true
                                THEN COALESCE(
                                    completed_at,
                                    NOW()
                                )
                                ELSE NULL
                            END,

                        submitted_codes = $2::jsonb

                    WHERE user_id = $3
                      AND lesson_id = $4
                    `,
                    [
                        lessonCompleted,

                        JSON.stringify(
                            submittedCodes
                        ),

                        user_id,
                        exercise.lesson_id
                    ]
                );
            }

            await client.query("COMMIT");

        } catch (databaseError) {
            await client.query("ROLLBACK");
            throw databaseError;

        } finally {
            client.release();
        }

        // ==================================
        // 8. รอผู้เรียนกดขอคำแนะนำ AI
        // ==================================

        // การส่งตรวจไม่สร้าง AI Job
        // ผู้เรียนขอคำแนะนำผ่าน POST /api/submit/ai ภายหลัง

        // ==================================
        // 9. ส่งผลกลับ Frontend
        // ==================================

        // ไม่มีการ await askAI() ที่นี่
        // จึงไม่ต้องรอ AI ตอบกลับ
        //
        // ไม่ส่ง aiPrompt ออกไป

        return res.json(responseResult);

    } catch (error) {
        console.error(
            "Submit Code Error:",
            error
        );

        return res.status(500).json({
            success: false,
            errors: [
                "Internal Server Error"
            ]
        });
    }
};

// ขอ AI เฉพาะคำตอบล่าสุดที่ตรวจและบันทึกไว้ โดยไม่รับ Prompt จากผู้เรียน
exports.requestAIFeedback = async (req, res) => {
    const userId = req.user?.id;
    const { exercise_id, submissionId } = req.body || {};
    if (!userId) return res.status(401).json({ message: "กรุณาเข้าสู่ระบบ" });
    if (!Number.isSafeInteger(Number(exercise_id)) || Number(exercise_id) <= 0 ||
        typeof submissionId !== "string" || !submissionId) {
        return res.status(400).json({ message: "กรุณาส่งตรวจคำตอบก่อนขอคำแนะนำ AI" });
    }
    let client;
    let job;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        const exerciseResult = await client.query(`
            SELECT e.*, c.name AS language FROM exercises e
            JOIN lessons l ON l.id = e.lesson_id
            JOIN categories c ON c.id = l.category_id WHERE e.id = $1
                AND e.is_published AND l.is_published AND c.is_published
        `, [exercise_id]);
        const exercise = exerciseResult.rows[0];
        if (!exercise) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "ไม่พบแบบฝึกหัด" });
        }
        await client.query("SELECT pg_advisory_xact_lock($1::integer, $2::integer)",
            [Number(userId), Number(exercise.lesson_id)]);
        const progress = await client.query(`SELECT submitted_codes FROM user_progress
            WHERE user_id = $1 AND lesson_id = $2`, [userId, exercise.lesson_id]);
        const saved = progress.rows[0]?.submitted_codes?.[String(exercise.id)];
        if (!saved || saved.submissionId !== submissionId) {
            await client.query("ROLLBACK");
            return res.status(409).json({ message: "ผลส่งคำตอบเปลี่ยนแล้ว กรุณาส่งตรวจโค้ดอีกครั้ง" });
        }
        if (saved.passed || typeof saved.code !== "string") {
            await client.query("ROLLBACK");
            return res.status(400).json({ message: "คำตอบนี้ไม่จำเป็นต้องขอคำแนะนำ AI" });
        }
        const existing = saved.aiRequestId && getJob(saved.aiRequestId, userId);
        if (existing || saved.aiStatus === "completed") {
            await client.query("COMMIT");
            return res.json({
                submissionId,
                aiRequestId: existing?.id || saved.aiRequestId,
                aiStatus: existing?.status || saved.aiStatus,
                aiFeedback: existing?.feedback || saved.aiFeedback || "",
                aiError: existing?.error || saved.aiError || ""
            });
        }
        // สร้าง Prompt จากโค้ดและเงื่อนไขฝั่งเซิร์ฟเวอร์เท่านั้น
        const testCases = await client.query(
            "SELECT * FROM test_cases WHERE exercise_id = $1 ORDER BY id", [exercise.id]);
        const language = String(exercise.language || "").toLowerCase();
        const judge = language === "html" ? htmlJudge.check : language === "css" ? cssJudge.check :
            language === "javascript" ? judgeJavaScript : null;
        if (!judge) throw new Error("Unsupported language");
        const result = await judge(saved.code, testCases.rows, {
            userId, exerciseId: exercise.id, exerciseType: exercise.type
        });
        if (result.success || !result.aiPrompt?.trim()) {
            await client.query("ROLLBACK");
            return res.status(409).json({ message: "เงื่อนไขตรวจอาจเปลี่ยนแล้ว กรุณาส่งตรวจคำตอบอีกครั้ง" });
        }
        job = createJob({ userId, exerciseId: exercise.id, exerciseType: exercise.type,
            language: exercise.language, prompt: result.aiPrompt, deferred: true });
        await client.query(`UPDATE user_progress SET submitted_codes = jsonb_set(
            submitted_codes, ARRAY[$3::text], (submitted_codes -> $3::text) || $4::jsonb, false)
            WHERE user_id = $1 AND lesson_id = $2`,
            [userId, exercise.lesson_id, String(exercise.id), JSON.stringify({
                aiRequestId: job.id, aiStatus: "pending", aiFeedback: "", aiError: ""
            })]);
        await client.query("COMMIT");
        startJob(job.id, userId);
        return res.json({ submissionId, aiRequestId: job.id,
            aiStatus: "pending", aiFeedback: "", aiError: "" });
    } catch (error) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        console.error("Request AI Feedback Error:", error);
        return res.status(error.code === "AI_QUEUE_FULL" ? 503 : 500).json({
            message: error.code === "AI_QUEUE_FULL" ? error.message : "ไม่สามารถขอคำแนะนำ AI ได้ กรุณาลองใหม่"
        });
    } finally { client?.release(); }
};
