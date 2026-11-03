const pool = require("../../config/db");

const {
    saveProfileImage,
    deleteProfileImage,
} = require("../../services/profileImageService");

// =========================================================
// อัปเดตชื่อ พร้อมคืนรูปโปรไฟล์เดิมกลับไปด้วย
// =========================================================

exports.updateName = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Name is required",
            });
        }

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
                created_at,
                profile_image
            `,
            [name.trim(), id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        return res.status(200).json({
            message: "Name updated successfully",
            user: result.rows[0],
        });
    } catch (error) {
        console.error("Update Name Error:", error);

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// =========================================================
// เพิ่มหรือเปลี่ยนรูป: เก็บไฟล์บน Cloudinary
// PUT /api/account/:id/profile-image
// =========================================================

exports.updateProfileImage = async (req, res) => {
    let newImagePath = null;
    let databaseUpdated = false;

    try {
        const { id } = req.params;

        if (!req.file) {
            return res.status(400).json({
                message: "กรุณาเลือกไฟล์รูปโปรไฟล์",
            });
        }

        const existing = await pool.query(
            `
            SELECT id, profile_image
            FROM users
            WHERE id = $1
            `,
            [id]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "ไม่พบผู้ใช้งาน",
            });
        }

        const oldImagePath = existing.rows[0].profile_image;

        // อัปโหลดไฟล์ แล้วรับ URL แบบ HTTPS
        newImagePath = await saveProfileImage(req.file);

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
                message: "ไม่พบผู้ใช้งาน",
            });
        }

        databaseUpdated = true;

        // ลบรูปเก่าเมื่อฐานข้อมูลบันทึกรูปใหม่แล้ว
        if (oldImagePath && oldImagePath !== newImagePath) {
            await deleteProfileImage(oldImagePath);
        }

        return res.status(200).json({
            message: "อัปเดตรูปโปรไฟล์สำเร็จ",
            user: result.rows[0],
        });
    } catch (error) {
        console.error("Update Profile Image Error:", error);

        return res.status(error.statusCode || 500).json({
            message:
                error.statusCode === 400
                    ? error.message
                    : "ไม่สามารถอัปเดตรูปโปรไฟล์ได้",
        });
    } finally {
        // หากบันทึกฐานข้อมูลไม่สำเร็จ ให้ลบรูปใหม่ที่อัปโหลดไว้
        if (newImagePath && !databaseUpdated) {
            await deleteProfileImage(newImagePath);
        }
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
                message: "ไม่พบผู้ใช้งาน",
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

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "ไม่พบผู้ใช้งาน",
            });
        }

        await deleteProfileImage(oldImagePath);

        return res.status(200).json({
            message: "ลบรูปโปรไฟล์สำเร็จ",
            user: result.rows[0],
        });
    } catch (error) {
        console.error("Remove Profile Image Error:", error);

        return res.status(500).json({
            message: "ไม่สามารถลบรูปโปรไฟล์ได้",
        });
    }
};