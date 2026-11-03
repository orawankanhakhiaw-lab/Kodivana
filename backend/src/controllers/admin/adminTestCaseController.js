
const pool = require("../../config/db");

const stripHtml = (html) => {
    if (!html) return "";

    return html
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
};


// =====================================================
// GET ALL TEST CASES
// =====================================================

exports.getAllTestCases = async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                test_cases.id,
                exercises.lesson_id,
                test_cases.exercise_id,

                lessons.title AS lesson,

                exercises.question AS exercise,

                categories.name AS language,

                test_cases.rule_type,
                test_cases.rule_data,
                test_cases.error_message

            FROM test_cases

            JOIN exercises
                ON test_cases.exercise_id = exercises.id

            JOIN lessons
                ON exercises.lesson_id = lessons.id

            JOIN categories
                ON lessons.category_id = categories.id

            ORDER BY
                lessons.id,
                exercises.id,
                test_cases.id
        `);

        res.json(result.rows);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

};


// =====================================================
// CREATE TEST CASE
// =====================================================

exports.createTestCase = async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            exercise_id,
            rule_type,
            rule_data,
            error_message
        } = req.body;

        await client.query("BEGIN");

        // 1. สร้าง Test Case
        const result = await client.query(
            `
            INSERT INTO test_cases
            (
                exercise_id,
                rule_type,
                rule_data,
                error_message
            )
            VALUES
            ($1, $2, $3, $4)
            RETURNING *;
            `,
            [
                exercise_id,
                rule_type,
                JSON.parse(rule_data),
                error_message
            ]
        );

        const testCase = result.rows[0];

        // 2. ดึงชื่อ Exercise
        const exerciseResult = await client.query(
            `
            SELECT id, question
            FROM exercises
            WHERE id = $1
            `,
            [exercise_id]
        );

        if (exerciseResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Exercise not found"
            });
        }

        const exercise = exerciseResult.rows[0];

        // 3. บันทึก Activity Log
        await client.query(
            `
            INSERT INTO admin_activities
            (
                action,
                target_type,
                target_id,
                description
            )
            VALUES ($1, $2, $3, $4)
            `,
            [
                "create",
                "testcase",
                testCase.id,
                `เพิ่มเงื่อนไขตรวจสอบของแบบฝึกหัด "${stripHtml(exercise.question)}"`
            ]
        );

        await client.query("COMMIT");

        res.status(201).json(testCase);

    } catch (err) {
        await client.query("ROLLBACK");

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    } finally {
        client.release();
    }
};


// =====================================================
// CREATE MULTIPLE TEST CASES
// =====================================================

exports.createTestCasesBulk = async (req, res) => {
    const client = await pool.connect();

    try {

        const {
            exercise_id,
            conditions
        } = req.body;


        // =================================================
        // 1. ตรวจสอบข้อมูลเบื้องต้น
        // =================================================

        if (!exercise_id) {

            return res.status(400).json({
                message: "exercise_id is required"
            });

        }


        if (!Array.isArray(conditions) || conditions.length === 0) {

            return res.status(400).json({
                message: "conditions must be a non-empty array"
            });

        }


        // =================================================
        // 2. ตรวจสอบ Exercise
        // =================================================

        const exerciseResult = await client.query(
            `
            SELECT id, question
            FROM exercises
            WHERE id = $1
            `,
            [exercise_id]
        );


        if (exerciseResult.rows.length === 0) {

            return res.status(404).json({
                message: "Exercise not found"
            });

        }


        const exercise = exerciseResult.rows[0];


        // =================================================
        // 3. ตรวจสอบแต่ละ Condition ก่อนเริ่ม Transaction
        // =================================================

        for (let i = 0; i < conditions.length; i++) {

            const condition = conditions[i];

            if (!condition.rule_type) {

                return res.status(400).json({
                    message: `Condition ${i + 1}: rule_type is required`
                });

            }


            if (!condition.rule_data) {

                return res.status(400).json({
                    message: `Condition ${i + 1}: rule_data is required`
                });

            }


            if (
                condition.error_message === undefined ||
                condition.error_message === null
            ) {

                return res.status(400).json({
                    message: `Condition ${i + 1}: error_message is required`
                });

            }

        }


        // =================================================
        // 4. เริ่ม Transaction
        // =================================================

        await client.query("BEGIN");


        const createdTestCases = [];


        // =================================================
        // 5. INSERT ทุก Condition
        // =================================================

        for (const condition of conditions) {

            let parsedRuleData;


            try {

                // รองรับทั้งกรณีที่ Frontend ส่ง JSON string
                // และกรณีที่ส่ง object มาโดยตรง

                parsedRuleData =
                    typeof condition.rule_data === "string"
                        ? JSON.parse(condition.rule_data)
                        : condition.rule_data;

            } catch (parseError) {

                throw new Error(
                    "Invalid rule_data JSON"
                );

            }


            const result = await client.query(
                `
                INSERT INTO test_cases
                (
                    exercise_id,
                    rule_type,
                    rule_data,
                    error_message
                )
                VALUES
                ($1, $2, $3, $4)
                RETURNING *;
                `,
                [
                    exercise_id,
                    condition.rule_type,
                    parsedRuleData,
                    condition.error_message
                ]
            );


            const testCase = result.rows[0];

            createdTestCases.push(testCase);


            // =================================================
            // 6. Activity Log ของแต่ละ Test Case
            // =================================================

            await client.query(
                `
                INSERT INTO admin_activities
                (
                    action,
                    target_type,
                    target_id,
                    description
                )
                VALUES ($1, $2, $3, $4)
                `,
                [
                    "create",
                    "testcase",
                    testCase.id,
                    `เพิ่มเงื่อนไขตรวจสอบของแบบฝึกหัด "${stripHtml(exercise.question)}"`
                ]
            );

        }


        // =================================================
        // 7. ยืนยัน Transaction
        // =================================================

        await client.query("COMMIT");


        // =================================================
        // 8. ส่งผลลัพธ์กลับ Frontend
        // =================================================

        res.status(201).json({

            message: "Test Cases created successfully",

            exercise_id,

            count: createdTestCases.length,

            testCases: createdTestCases

        });


    } catch (err) {

        // =================================================
        // Rollback เมื่อเกิดข้อผิดพลาด
        // =================================================

        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback error:", rollbackError);
        }


        console.error("Bulk create test cases error:", err);


        res.status(500).json({
            message: "Server Error"
        });


    } finally {

        client.release();

    }
};


// =====================================================
// UPDATE TEST CASE
// =====================================================

exports.updateTestCase = async (req, res) => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        const {
            exercise_id,
            rule_type,
            rule_data,
            error_message
        } = req.body;

        await client.query("BEGIN");

        // 1. แก้ไข Test Case
        const result = await client.query(
            `
            UPDATE test_cases

            SET
                exercise_id = $1,
                rule_type = $2,
                rule_data = $3,
                error_message = $4

            WHERE id = $5

            RETURNING *;
            `,
            [
                exercise_id,
                rule_type,
                JSON.parse(rule_data),
                error_message,
                id
            ]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Test Case not found"
            });
        }

        const testCase = result.rows[0];

        // 2. ดึงชื่อ Exercise
        const exerciseResult = await client.query(
            `
            SELECT id, question
            FROM exercises
            WHERE id = $1
            `,
            [exercise_id]
        );

        if (exerciseResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Exercise not found"
            });
        }

        const exercise = exerciseResult.rows[0];

        // 3. บันทึก Activity Log
        await client.query(
            `
            INSERT INTO admin_activities
            (
                action,
                target_type,
                target_id,
                description
            )
            VALUES ($1, $2, $3, $4)
            `,
            [
                "update",
                "testcase",
                testCase.id,
                `แก้ไขเงื่อนไขตรวจสอบของแบบฝึกหัด "${stripHtml(exercise.question)}"`
            ]
        );

        await client.query("COMMIT");

        res.json(testCase);

    } catch (err) {
        await client.query("ROLLBACK");

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    } finally {
        client.release();
    }
};


// =====================================================
// GET TEST CASES BY EXERCISE
// =====================================================

exports.getTestCasesByExercise = async (req, res) => {

    try {

        const { exerciseId } = req.params;


        const result = await pool.query(

            `
            SELECT
                id,
                exercise_id,
                rule_type,
                rule_data,
                error_message

            FROM test_cases

            WHERE exercise_id = $1

            ORDER BY id
            `,

            [exerciseId]

        );


        res.json(result.rows);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

};


// =====================================================
// DELETE TEST CASE
// =====================================================

exports.deleteTestCase = async (req, res) => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        await client.query("BEGIN");

        // 1. หา Test Case และ Exercise ที่เกี่ยวข้องก่อนลบ
        const testCaseResult = await client.query(
            `
            SELECT
                test_cases.id,
                test_cases.exercise_id,
                exercises.question

            FROM test_cases

            JOIN exercises
                ON test_cases.exercise_id = exercises.id

            WHERE test_cases.id = $1
            `,
            [id]
        );

        if (testCaseResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Test Case not found"
            });
        }

        const testCase = testCaseResult.rows[0];

        // 2. บันทึก Activity Log
        await client.query(
            `
            INSERT INTO admin_activities
            (
                action,
                target_type,
                target_id,
                description
            )
            VALUES ($1, $2, $3, $4)
            `,
            [
                "delete",
                "testcase",
                testCase.id,
                `ลบเงื่อนไขตรวจสอบของแบบฝึกหัด "${stripHtml(testCase.question)}"`
            ]
        );

        // 3. ลบ Test Case
        await client.query(
            `
            DELETE FROM test_cases
            WHERE id = $1
            `,
            [id]
        );

        // 4. ยืนยัน Transaction
        await client.query("COMMIT");

        res.json({
            message: "Deleted successfully"
        });

    } catch (err) {
        await client.query("ROLLBACK");

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });

    } finally {
        client.release();
    }
};

