
const pool = require("../config/db");

const htmlJudge = require("../judges/html/judge");
const cssJudge = require("../judges/css/judge");

const {
    judgeJavaScript
} = require("../judges/javascript/judge");

const {
    createJob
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
            `,
            [exercise_id]
        );

        if (exerciseResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                errors: ["Exercise not found"]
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

        const responseResult = {
            success: result.success === true,
            score: result.score ?? 0,
            maxScore: result.maxScore ?? 5,

            errors: result.errors ?? [],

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
                ? "pending"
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

                aiFeedback: "",

                aiRequestId: null,

                aiStatus: needsAI
                    ? "pending"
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
                    WHERE lesson_id = $1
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
        // 8. สร้าง AI Queue Job
        // ==================================

        // คะแนนและ Progress ถูกบันทึกแล้ว
        // หาก Queue มีปัญหา จะไม่ทำให้
        // ผลตรวจคำตอบที่สำเร็จสูญหาย

        if (needsAI) {
            try {
                const job = createJob({
                    userId: user_id,

                    exerciseId: exercise.id,

                    exerciseType: exercise.type,

                    language: exercise.language,

                    prompt: aiPrompt
                });

                responseResult.aiRequestId = job.id;
                responseResult.aiStatus = job.status;

                // เก็บ Job ID ไว้ใน Progress
                // เพื่อให้ Frontend เรียกติดตามผล
                //
                // อัปเดตเฉพาะ Exercise ที่ยังมี
                // ผลตรวจตรงกับการส่งครั้งนี้
                // ป้องกัน Job เก่าเขียนทับงานใหม่

                await pool.query(
                    `
                    UPDATE user_progress
                    SET submitted_codes =
                        jsonb_set(
                            submitted_codes,
                            ARRAY[$3::text],
                            (
                                submitted_codes -> $3::text
                            ) || $4::jsonb,
                            false
                        )
                    WHERE user_id = $1
                      AND lesson_id = $2
                      AND (
                          submitted_codes
                          -> $3::text
                          ->> 'code'
                      ) = $5
                    `,
                    [
                        user_id,
                        exercise.lesson_id,
                        String(exercise.id),

                        JSON.stringify({
                            aiRequestId: job.id,
                            aiStatus: job.status
                        }),

                        code
                    ]
                );

            } catch (queueError) {
                console.error(
                    "Create AI Job Error:",
                    queueError
                );

                responseResult.aiStatus = "failed";
                responseResult.aiRequestId = null;
                responseResult.aiError =
                    "ไม่สามารถสร้างคำแนะนำ AI ได้ในขณะนี้";

                // ไม่ส่ง HTTP 500 เพราะ
                // Rule Engine ตรวจสำเร็จแล้ว
            }
        }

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
