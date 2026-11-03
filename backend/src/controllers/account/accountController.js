
const pool = require("../../config/db");


// =========================================================
// Update User Name
// =========================================================

exports.updateName = async (req, res) => {

    try {

        const { id } = req.params;
        const { name } = req.body;


        // -------------------------------------------------
        // ตรวจสอบข้อมูล
        // -------------------------------------------------

        if (!name || !name.trim()) {

            return res.status(400).json({
                message: "Name is required"
            });

        }


        // -------------------------------------------------
        // อัปเดตชื่อ User
        // -------------------------------------------------

        const result = await pool.query(
            `
            UPDATE users
            SET name = $1
            WHERE id = $2
            RETURNING
                id,
                name,
                email,
                email_verified,
                role,
                created_at;
            `,
            [
                name.trim(),
                id
            ]
        );


        // -------------------------------------------------
        // ไม่พบ User
        // -------------------------------------------------

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "User not found"
            });

        }


        // -------------------------------------------------
        // ส่งข้อมูล User ที่อัปเดตแล้วกลับไป
        // -------------------------------------------------

        res.status(200).json({

            message: "Name updated successfully",

            user: result.rows[0]

        });


    } catch (error) {

        console.error(
            "Update Name Error:",
            error
        );


        res.status(500).json({

            message: "Server Error"

        });

    }

};

const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const profilesDir = path.join(
    __dirname,
    "../../../uploads/profiles"
);

// ตรวจสอบข้อมูลจริงภายในไฟล์รูป
const getImageExtension = (file) => {
    if (!file?.buffer) return null;

    const buffer = file.buffer;

    if (
        file.mimetype === "image/jpeg" &&
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return ".jpg";
    }

    if (
        file.mimetype === "image/png" &&
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a
            ])
        )
    ) {
        return ".png";
    }

    if (
        file.mimetype === "image/webp" &&
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return ".webp";
    }

    return null;
};

// บันทึกรูปใหม่
const saveProfileImage = async (file) => {
    const extension = getImageExtension(file);

    if (!extension) {
        const error = new Error(
            "รองรับเฉพาะไฟล์ JPG, PNG และ WEBP ที่ถูกต้อง"
        );

        error.statusCode = 400;
        throw error;
    }

    await fs.mkdir(profilesDir, {
        recursive: true
    });

    const filename = `${crypto.randomUUID()}${extension}`;

    await fs.writeFile(
        path.join(profilesDir, filename),
        file.buffer,
        { flag: "wx" }
    );

    return `/uploads/profiles/${filename}`;
};

// ลบเฉพาะไฟล์ที่อยู่ในโฟลเดอร์รูปโปรไฟล์ของระบบ
const removeProfileImageFile = async (imagePath) => {
    if (
        typeof imagePath !== "string" ||
        !imagePath.startsWith("/uploads/profiles/")
    ) {
        return;
    }

    const filename = path.basename(imagePath);

    if (!filename || filename === "." || filename === "..") {
        return;
    }

    try {
        await fs.unlink(path.join(profilesDir, filename));
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Delete Profile Image Error:", error);
        }
    }
};

// =========================================================
// เพิ่มหรือเปลี่ยนรูปโปรไฟล์
// PUT /api/account/:id/profile-image
// =========================================================

exports.updateProfileImage = async (req, res) => {
    let newImagePath = null;
    let databaseUpdated = false;

    try {
        const { id } = req.params;

        if (!req.file) {
            return res.status(400).json({
                message: "กรุณาเลือกไฟล์รูปโปรไฟล์"
            });
        }

        // ตรวจสอบว่ามีผู้ใช้นี้อยู่หรือไม่
        const existingResult = await pool.query(
            `
            SELECT id, profile_image
            FROM users
            WHERE id = $1
            `,
            [id]
        );

        if (existingResult.rows.length === 0) {
            return res.status(404).json({
                message: "ไม่พบผู้ใช้งาน"
            });
        }

        const oldImagePath =
            existingResult.rows[0].profile_image;

        // บันทึกไฟล์ใหม่
        newImagePath = await saveProfileImage(req.file);

        // อัปเดต path ในฐานข้อมูล
        const result = await pool.query(
            `
            UPDATE users
            SET profile_image = $1
            WHERE id = $2
            RETURNING id, profile_image
            `,
            [newImagePath, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "ไม่พบผู้ใช้งาน"
            });
        }

        databaseUpdated = true;

        // ลบไฟล์เก่าหลังฐานข้อมูลอัปเดตสำเร็จ
        if (oldImagePath && oldImagePath !== newImagePath) {
            await removeProfileImageFile(oldImagePath);
        }

        return res.status(200).json({
            message: "อัปเดตรูปโปรไฟล์สำเร็จ",
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Update Profile Image Error:", error);

        // ถ้าบันทึกไฟล์ใหม่แล้ว แต่ฐานข้อมูลยังไม่อัปเดต
        // ให้ลบไฟล์ใหม่นั้นเพื่อลดไฟล์ตกค้าง
        if (newImagePath && !databaseUpdated) {
            await removeProfileImageFile(newImagePath);
        }

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : "ไม่สามารถอัปเดตรูปโปรไฟล์ได้"
        });
    }
};

// =========================================================
// ลบรูปโปรไฟล์
// DELETE /api/account/:id/profile-image
// =========================================================

exports.removeProfileImage = async (req, res) => {
    try {
        const { id } = req.params;

        const existing = await pool.query(
            `
            SELECT profile_image
            FROM users
            WHERE id = $1
            `,
            [id]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "ไม่พบผู้ใช้งาน"
            });
        }

        const oldImagePath = existing.rows[0].profile_image;

        const result = await pool.query(
            `
            UPDATE users
            SET profile_image = NULL
            WHERE id = $1
            RETURNING id, profile_image
            `,
            [id]
        );

        // ลบไฟล์เก่าหลังบันทึก NULL สำเร็จแล้ว
        await removeProfileImageFile(oldImagePath);

        return res.status(200).json({
            message: "ลบรูปโปรไฟล์สำเร็จ",
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Remove Profile Image Error:", error);

        return res.status(500).json({
            message: "ไม่สามารถลบรูปโปรไฟล์ได้"
        });
    }
};