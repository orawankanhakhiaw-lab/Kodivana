const pool = require("../../config/db");
const path = require("path");
const fs = require("fs/promises");
const crypto = require("crypto");
const { v2: cloudinary } = require("cloudinary");

const CLOUD_FOLDER = "codelab/exercises";

const uploadDir = path.resolve(
    __dirname,
    "../../../uploads/exercises"
);

// =====================================================
// ตั้งค่าการเชื่อมต่อ Cloudinary
// =====================================================

function configureCloudinary() {
    const {
        CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET,
    } = process.env;

    if (
        !CLOUDINARY_CLOUD_NAME ||
        !CLOUDINARY_API_KEY ||
        !CLOUDINARY_API_SECRET
    ) {
        throw new Error(
            "ยังไม่ได้ตั้งค่าการเชื่อมต่อ Cloudinary"
        );
    }

    cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
    });
}

// =====================================================
// อัปโหลดรูปจากไฟล์ชั่วคราวไป Cloudinary
// =====================================================

async function uploadExpectedImage(file) {
    if (!file) return null;

    configureCloudinary();

    const publicId =
        `${CLOUD_FOLDER}/${crypto.randomUUID()}`;

    let result;

    try {
        result = await cloudinary.uploader.upload(
            file.path,
            {
                resource_type: "image",
                public_id: publicId,
                overwrite: false,
                allowed_formats: [
                    "jpg",
                    "jpeg",
                    "png",
                    "webp",
                    "gif",
                ],
            }
        );

        if (!result?.secure_url) {
            throw new Error(
                "Cloudinary ไม่ได้ส่ง URL รูปกลับมา"
            );
        }

        return result.secure_url;
    } catch (error) {
        // ล้างรูปหากอัปโหลดสำเร็จแต่ไม่ได้รับ URL ที่ใช้งานได้
        if (result) {
            try {
                await cloudinary.uploader.destroy(
                    publicId,
                    {
                        resource_type: "image",
                    }
                );
            } catch (cleanupError) {
                console.error(
                    "Cloud upload cleanup failed:",
                    cleanupError.message
                );
            }
        }

        throw error;
    }
}

// =====================================================
// แปลง HTML เป็นข้อความสำหรับ Activity Log
// =====================================================

const stripHtml = (html) => {
    if (!html) return "";

    return html
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
};

// =====================================================
// ตรวจพาธรูปเดิมที่เก็บในเครื่อง
// =====================================================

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

    if (
        !filename ||
        filename === "." ||
        filename === ".." ||
        filename.includes("\\") ||
        filename.includes("/") ||
        filename !== path.basename(filename)
    ) {
        return null;
    }

    return path.join(uploadDir, filename);
};

// =====================================================
// ลบรูป Cloudinary หรือไฟล์เดิมในเครื่อง
// การลบไม่สำเร็จจะไม่ทำให้การบันทึกข้อมูลล้มเหลว
// =====================================================

const removeImageFile = async (imagePath) => {
    if (
        typeof imagePath === "string" &&
        imagePath.startsWith("https://")
    ) {
        try {
            const url = new URL(imagePath);

            const cloudName =
                process.env.CLOUDINARY_CLOUD_NAME;

            const prefix =
                `/${cloudName}/image/upload/`;

            // ลบเฉพาะรูปในบัญชี Cloudinary ของระบบ
            if (
                !cloudName ||
                url.hostname !== "res.cloudinary.com" ||
                !url.pathname.startsWith(prefix)
            ) {
                return;
            }

            const publicId = url.pathname
                .slice(prefix.length)
                .replace(/^v\d+\//, "")
                .replace(/\.[^/.]+$/, "");

            const folderPrefix = `${CLOUD_FOLDER}/`;

            if (!publicId.startsWith(folderPrefix)) {
                return;
            }

            const filename = publicId.slice(
                folderPrefix.length
            );

            // ลบเฉพาะรูปที่ระบบสร้างชื่อแบบ UUID
            if (!/^[a-f0-9-]{36}$/i.test(filename)) {
                return;
            }

            configureCloudinary();

            await cloudinary.uploader.destroy(
                publicId,
                {
                    resource_type: "image",
                    invalidate: true,
                }
            );
        } catch (error) {
            console.error(
                "Cannot delete exercise cloud image:",
                error.message
            );
        }

        return;
    }

    const filePath = getImageFilePath(imagePath);

    if (!filePath) return;

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error(
                "Cannot delete exercise image:",
                error
            );
        }
    }
};

// =====================================================
// ล้างไฟล์ชั่วคราวที่ Multer บันทึกไว้
// =====================================================

async function cleanupTemporaryImage(file) {
    if (!file?.filename) return;

    await removeImageFile(
        `/uploads/exercises/${file.filename}`
    );
}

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

        return res.json(result.rows);
    } catch (error) {
        console.error(
            "Get Exercises Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// =====================================================
// CREATE EXERCISE
// =====================================================

exports.createExercise = async (req, res) => {
    let client;
    let transactionStarted = false;
    let newImagePath = null;
    let committed = false;

    try {
        client = await pool.connect();

        const {
            lesson_id,
            type,
            question,
            hint,
            time_limit,
            starter_code = null,
            starter_html = null,
        } = req.body;

        // อัปโหลดก่อนเริ่ม Transaction
        newImagePath = await uploadExpectedImage(
            req.file
        );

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
            RETURNING *
            `,
            [
                lesson_id,
                type,
                question,
                hint || null,
                type === "challenge" && time_limit
                    ? Number(time_limit)
                    : null,
                newImagePath,
                typeof starter_code === "string"
                    ? starter_code
                    : null,
                typeof starter_html === "string"
                    ? starter_html
                    : null,
            ]
        );

        const exercise = result.rows[0];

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
                `เพิ่มแบบฝึกหัด "${stripHtml(
                    exercise.question
                )}"`,
            ]
        );

        await client.query("COMMIT");

        transactionStarted = false;
        committed = true;

        return res.status(201).json(exercise);
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Rollback failed:",
                    rollbackError
                );
            }
        }

        // ลบรูปใหม่เฉพาะเมื่อยังบันทึกฐานข้อมูลไม่สำเร็จ
        if (newImagePath && !committed) {
            await removeImageFile(newImagePath);
        }

        console.error(
            "Create Exercise Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error",
        });
    } finally {
        if (client) client.release();

        await cleanupTemporaryImage(req.file);
    }
};

// =====================================================
// UPDATE EXERCISE
// =====================================================

exports.updateExercise = async (req, res) => {
    let client;
    let transactionStarted = false;
    let committed = false;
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
            starter_html,
        } = req.body;

        await client.query("BEGIN");
        transactionStarted = true;

        const existingResult = await client.query(
            `
            SELECT
                id,
                expected_output,
                starter_code,
                starter_html
            FROM exercises
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (existingResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(404).json({
                message: "Exercise not found",
            });
        }

        const existing = existingResult.rows[0];

        oldImagePath = existing.expected_output;

        // รูปใหม่ > สั่งลบรูป > เก็บรูปเดิม
        let expectedOutput = oldImagePath;

        if (req.file) {
            newImagePath =
                await uploadExpectedImage(req.file);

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
            RETURNING *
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
                typeof starter_code === "string"
                    ? starter_code
                    : existing.starter_code,
                typeof starter_html === "string"
                    ? starter_html
                    : existing.starter_html,
                id,
            ]
        );

        const exercise = result.rows[0];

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
                `แก้ไขแบบฝึกหัด "${stripHtml(
                    exercise.question
                )}"`,
            ]
        );

        await client.query("COMMIT");

        transactionStarted = false;
        committed = true;

        // ลบรูปเก่าเมื่อบันทึกข้อมูลใหม่สำเร็จแล้ว
        if (
            oldImagePath &&
            oldImagePath !== expectedOutput
        ) {
            await removeImageFile(oldImagePath);
        }

        return res.json(exercise);
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Rollback failed:",
                    rollbackError
                );
            }
        }

        // เก็บรูปเดิม และลบเฉพาะรูปใหม่ที่ยังไม่ได้ใช้งาน
        if (newImagePath && !committed) {
            await removeImageFile(newImagePath);
        }

        console.error(
            "Update Exercise Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error",
        });
    } finally {
        if (client) client.release();

        await cleanupTemporaryImage(req.file);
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
                message: "Exercise not found",
            });
        }

        const exercise = exerciseResult.rows[0];
        imagePath = exercise.expected_output;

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
                `ลบแบบฝึกหัด "${stripHtml(
                    exercise.question
                )}"`,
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

        // ลบรูปเมื่อฐานข้อมูลลบแบบฝึกหัดสำเร็จแล้ว
        if (imagePath) {
            await removeImageFile(imagePath);
        }

        return res.json({
            message: "Exercise deleted successfully",
        });
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Rollback failed:",
                    rollbackError
                );
            }
        }

        console.error(
            "Delete Exercise Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error",
        });
    } finally {
        if (client) client.release();
    }
};