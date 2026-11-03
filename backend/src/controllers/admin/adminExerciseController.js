
const pool = require("../../config/db");
const path = require("path");
const fs = require("fs/promises");

const uploadDir = path.resolve(
    __dirname,
    "../../../uploads/exercises"
);

const stripHtml = (html) => {
    if (!html) return "";

    return html
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
};

// สร้าง path สำหรับรูปที่อยู่ในโฟลเดอร์อัปโหลดของ Exercise เท่านั้น
const getImageFilePath = (imagePath) => {
    if (
        typeof imagePath !== "string" ||
        !imagePath.startsWith("/uploads/exercises/")
    ) {
        return null;
    }

    const filename = imagePath.slice(
        "/uploads/exercises/".length
    );

    // ป้องกันการเข้าถึงไฟล์นอกโฟลเดอร์
    if (
        !filename ||
        filename !== path.basename(filename)
    ) {
        return null;
    }

    return path.join(uploadDir, filename);
};

// ลบไฟล์ภาพ โดยไม่ให้กรณีไฟล์ไม่มีอยู่ทำให้ระบบล้มเหลว
const removeImageFile = async (imagePath) => {
    const filePath = getImageFilePath(imagePath);

    if (!filePath) return;

    try {
        await fs.unlink(filePath);
    } catch (err) {
        if (err.code !== "ENOENT") {
            console.error("Cannot delete exercise image:", err);
        }
    }
};

// =====================================================
// GET ALL EXERCISES
// =====================================================

exports.getAllExercises = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                exercises.id,
                exercises.lesson_id,
                lessons.title AS lesson,
                categories.name AS language,
                exercises.type,
                exercises.question,
                exercises.hint,
                exercises.time_limit,
                exercises.expected_output,
                exercises.starter_code,
                exercises.starter_html
            FROM exercises
            JOIN lessons
                ON exercises.lesson_id = lessons.id
            JOIN categories
                ON lessons.category_id = categories.id
            ORDER BY
                lessons.id,
                exercises.id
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
// CREATE EXERCISE
// =====================================================

exports.createExercise = async (req, res) => {
    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        const {
            lesson_id,
            type,
            question,
            hint,
            time_limit,
            starter_code = null,
            starter_html = null
        } = req.body;

        // Path ของรูปที่ Multer อัปโหลดสำเร็จ
        const expectedOutput = req.file
            ? `/uploads/exercises/${req.file.filename}`
            : null;

        await client.query("BEGIN");
        transactionStarted = true;

        const result = await client.query(
            `
            INSERT INTO exercises
            (
                lesson_id,
                type,
                question,
                hint,
                time_limit,
                expected_output,
                starter_code,
                starter_html
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
            `,
            [
                lesson_id,
                type,
                question,
                hint || null,
                type === "challenge" && time_limit
                    ? Number(time_limit)
                    : null,
                expectedOutput,
                typeof starter_code === "string" ? starter_code : null,
                typeof starter_html === "string" ? starter_html : null
            ]
        );

        const exercise = result.rows[0];

        // บันทึก Activity Log เหมือนระบบเดิม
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
                "exercise",
                exercise.id,
                `เพิ่มแบบฝึกหัด "${stripHtml(exercise.question)}"`
            ]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        res.status(201).json(exercise);
    } catch (err) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackErr) {
                console.error("Rollback failed:", rollbackErr);
            }
        }

        // หากบันทึกข้อมูลไม่สำเร็จ ให้ลบไฟล์ใหม่ที่อัปโหลดไว้
        if (req.file) {
            await removeImageFile(
                `/uploads/exercises/${req.file.filename}`
            );
        }

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });
    } finally {
        if (client) client.release();
    }
};

// =====================================================
// UPDATE EXERCISE
// =====================================================

exports.updateExercise = async (req, res) => {
    let client;
    let transactionStarted = false;
    let newImagePath = null;
    let oldImagePath = null;

    try {
        client = await pool.connect();

        const { id } = req.params;

        const {
            lesson_id,
            type,
            question,
            hint,
            time_limit,
            remove_expected_output_image,
            starter_code,
            starter_html
        } = req.body;

        await client.query("BEGIN");
        transactionStarted = true;

        // อ่านข้อมูลเดิมและล็อกแถวระหว่างแก้ไข
        const existingResult = await client.query(
            `
            SELECT id, expected_output, starter_code, starter_html
            FROM exercises
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (existingResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            if (req.file) {
                await removeImageFile(
                    `/uploads/exercises/${req.file.filename}`
                );
            }

            return res.status(404).json({
                message: "Exercise not found"
            });
        }

        oldImagePath =
            existingResult.rows[0].expected_output;

        // เลือกรูปใหม่ > สั่งลบรูป > เก็บรูปเดิม
        let expectedOutput = oldImagePath;

        if (req.file) {
            newImagePath =
                `/uploads/exercises/${req.file.filename}`;

            expectedOutput = newImagePath;
        } else if (
            remove_expected_output_image === "true"
        ) {
            expectedOutput = null;
        }

        const result = await client.query(
            `
            UPDATE exercises
            SET
                lesson_id = $1,
                type = $2,
                question = $3,
                hint = $4,
                time_limit = $5,
                expected_output = $6,
                starter_code = $7,
                starter_html = $8
            WHERE id = $9
            RETURNING *;
            `,
            [
                lesson_id,
                type,
                question,
                hint || null,
                type === "challenge" && time_limit
                    ? Number(time_limit)
                    : null,
                expectedOutput,
                typeof starter_code === "string" ? starter_code : existingResult.rows[0].starter_code,
                typeof starter_html === "string" ? starter_html : existingResult.rows[0].starter_html,
                id
            ]
        );

        const exercise = result.rows[0];

        // บันทึก Activity Log เหมือนระบบเดิม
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
                "exercise",
                exercise.id,
                `แก้ไขแบบฝึกหัด "${stripHtml(exercise.question)}"`
            ]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        // ลบรูปเดิมหลังจากบันทึกข้อมูลสำเร็จเท่านั้น
        if (
            oldImagePath &&
            oldImagePath !== expectedOutput
        ) {
            await removeImageFile(oldImagePath);
        }

        res.json(exercise);
    } catch (err) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackErr) {
                console.error("Rollback failed:", rollbackErr);
            }
        }

        // หากแก้ไขไม่สำเร็จ ให้ลบเฉพาะรูปใหม่
        // และเก็บรูปเดิมไว้
        if (req.file) {
            await removeImageFile(
                `/uploads/exercises/${req.file.filename}`
            );
        }

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });
    } finally {
        if (client) client.release();
    }
};

// =====================================================
// DELETE EXERCISE
// =====================================================

exports.deleteExercise = async (req, res) => {
    let client;
    let transactionStarted = false;
    let imagePath = null;

    try {
        client = await pool.connect();

        const { id } = req.params;

        await client.query("BEGIN");
        transactionStarted = true;

        // อ่านข้อมูลก่อนลบ รวมถึง path ของรูปภาพ
        const exerciseResult = await client.query(
            `
            SELECT id, question, expected_output
            FROM exercises
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (exerciseResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(404).json({
                message: "Exercise not found"
            });
        }

        const exercise = exerciseResult.rows[0];
        imagePath = exercise.expected_output;

        // บันทึก Activity Log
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
                "exercise",
                exercise.id,
                `ลบแบบฝึกหัด "${stripHtml(exercise.question)}"`
            ]
        );

        await client.query(
            `
            DELETE FROM exercises
            WHERE id = $1
            `,
            [id]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        // ลบไฟล์ภาพหลังจากฐานข้อมูลลบสำเร็จ
        if (imagePath) {
            await removeImageFile(imagePath);
        }

        res.json({
            message: "Exercise deleted successfully"
        });
    } catch (err) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackErr) {
                console.error("Rollback failed:", rollbackErr);
            }
        }

        console.error(err);

        res.status(500).json({
            message: "Server Error"
        });
    } finally {
        if (client) client.release();
    }
};
