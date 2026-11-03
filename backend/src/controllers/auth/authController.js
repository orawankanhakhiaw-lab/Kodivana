
const pool = require("../../config/db");

const {
    sendVerificationEmail
} = require("../../../services/emailService");

const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// =========================================================
// โฟลเดอร์สำหรับเก็บรูปโปรไฟล์
// =========================================================

const profilesDir = path.join(
    __dirname,
    "../../../uploads/profiles"
);


// =========================================================
// สร้าง OTP 6 หลัก
// =========================================================

const generateVerificationCode = () => {
    return Math.floor(
        100000 + Math.random() * 900000
    ).toString();
};


// =========================================================
// ตรวจสอบและบันทึกรูปโปรไฟล์
// =========================================================

const saveProfileImage = async (file) => {
    if (!file) {
        return null;
    }

    const buffer = file.buffer;
    let extension;

    // ตรวจสอบไฟล์ JPEG
    if (
        file.mimetype === "image/jpeg" &&
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        extension = ".jpg";
    }

    // ตรวจสอบไฟล์ PNG
    else if (
        file.mimetype === "image/png" &&
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a
            ])
        )
    ) {
        extension = ".png";
    }

    // ตรวจสอบไฟล์ WEBP
    else if (
        file.mimetype === "image/webp" &&
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        extension = ".webp";
    }

    else {
        const error = new Error(
            "ไฟล์รูปไม่ถูกต้อง รองรับเฉพาะ JPG, PNG และ WEBP"
        );

        error.statusCode = 400;
        throw error;
    }

    // สร้างโฟลเดอร์หากยังไม่มี
    await fs.mkdir(profilesDir, {
        recursive: true
    });

    // สร้างชื่อไฟล์แบบสุ่ม
    const filename =
        `${crypto.randomUUID()}${extension}`;

    const fullPath = path.join(
        profilesDir,
        filename
    );

    // บันทึกไฟล์ลงเครื่องเซิร์ฟเวอร์
    await fs.writeFile(
        fullPath,
        buffer,
        { flag: "wx" }
    );

    // คืนค่า path สำหรับเก็บในฐานข้อมูล
    return `/uploads/profiles/${filename}`;
};


// =========================================================
// ลบรูปโปรไฟล์
// =========================================================

const deleteProfileImage = async (imagePath) => {
    if (
        !imagePath ||
        !imagePath.startsWith("/uploads/profiles/")
    ) {
        return;
    }

    // ป้องกันการใช้ path ที่ออกนอกโฟลเดอร์
    const filename = path.basename(imagePath);

    const fullPath = path.join(
        profilesDir,
        filename
    );

    try {
        await fs.unlink(fullPath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error(
                "Delete Profile Image Error:",
                error
            );
        }
    }
};


// =========================================================
// Register
// =========================================================

exports.register = async (req, res) => {
    let client;
    let transactionStarted = false;

    let savedImagePath = null;

    // true เมื่อฐานข้อมูลอ้างถึงรูปที่บันทึกแล้ว
    let savedImageReferenced = false;

    try {
        client = await pool.connect();

        const {
            name,
            email,
            password
        } = req.body;

        // -------------------------------------------------
        // ตรวจสอบข้อมูล
        // -------------------------------------------------

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message:
                    "Name, email and password are required"
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim();

        // -------------------------------------------------
        // ตรวจสอบอีเมลที่มีอยู่แล้ว
        // -------------------------------------------------

        const existingUser = await client.query(
            `
            SELECT
                id,
                email_verified,
                profile_image
            FROM users
            WHERE email = $1
            `,
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            const existing = existingUser.rows[0];

            // อีเมลที่ยืนยันแล้ว
            if (existing.email_verified) {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            // -------------------------------------------------
            // อีเมลเดิมยังไม่ยืนยัน
            // -------------------------------------------------

            if (req.file) {
                savedImagePath =
                    await saveProfileImage(req.file);
            }

            const verificationCode =
                generateVerificationCode();

            const verificationExpires =
                new Date(Date.now() + 60 * 1000);

            // ถ้าไม่ได้ส่งรูปใหม่ ให้คงรูปเดิมไว้
            const updateResult = await client.query(
                `
                UPDATE users
                SET
                    verification_code = $1,
                    verification_expires = $2,
                    profile_image = CASE
                        WHEN $3::text IS NOT NULL THEN $3
                        ELSE profile_image
                    END
                WHERE id = $4
                RETURNING
                    id,
                    name,
                    email,
                    profile_image
                `,
                [
                    verificationCode,
                    verificationExpires,
                    savedImagePath,
                    existing.id
                ]
            );

            // ฐานข้อมูลอ้างถึงรูปใหม่แล้ว
            savedImageReferenced = Boolean(
                savedImagePath
            );

            // ลบรูปเก่าหลังอัปเดตฐานข้อมูลสำเร็จ
            if (
                savedImagePath &&
                existing.profile_image &&
                existing.profile_image !== savedImagePath
            ) {
                await deleteProfileImage(
                    existing.profile_image
                );
            }

            await sendVerificationEmail(
                normalizedEmail,
                verificationCode
            );

            return res.status(200).json({
                message:
                    "Verification code sent to your email",

                emailVerificationRequired: true,

                expiresAt: verificationExpires,

                user: updateResult.rows[0]
            });
        }

        // -------------------------------------------------
        // ผู้ใช้ใหม่
        // -------------------------------------------------

        if (req.file) {
            savedImagePath =
                await saveProfileImage(req.file);
        }

        const verificationCode =
            generateVerificationCode();

        const verificationExpires =
            new Date(Date.now() + 60 * 1000);

        // -------------------------------------------------
        // เริ่ม Transaction
        // -------------------------------------------------

        await client.query("BEGIN");
        transactionStarted = true;

        // -------------------------------------------------
        // สร้าง User พร้อมตำแหน่งรูปโปรไฟล์
        // -------------------------------------------------

        const result = await client.query(
            `
            INSERT INTO users
            (
                name,
                email,
                password_hash,
                email_verified,
                verification_code,
                verification_expires,
                profile_image
            )
            VALUES
            (
                $1,
                $2,
                $3,
                FALSE,
                $4,
                $5,
                $6
            )
            RETURNING
                id,
                name,
                email,
                email_verified,
                created_at,
                profile_image
            `,
            [
                normalizedName,
                normalizedEmail,
                password,
                verificationCode,
                verificationExpires,
                savedImagePath
            ]
        );

        const user = result.rows[0];

        // -------------------------------------------------
        // บันทึก Activity
        // -------------------------------------------------

        await client.query(
            `
            INSERT INTO admin_activities
            (
                action,
                target_type,
                target_id,
                description
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4
            )
            `,
            [
                "create",
                "member",
                user.id,
                `สมัครสมาชิกใหม่ "${user.name}"`
            ]
        );

        // -------------------------------------------------
        // ยืนยัน Transaction
        // -------------------------------------------------

        await client.query("COMMIT");

        transactionStarted = false;
        savedImageReferenced = Boolean(savedImagePath);

        // -------------------------------------------------
        // ส่ง OTP ไปยัง Email
        // -------------------------------------------------

        console.log("กำลังส่ง OTP...");
        console.log("Email:", normalizedEmail);

        await sendVerificationEmail(
            normalizedEmail,
            verificationCode
        );

        console.log("ส่ง OTP สำเร็จ!");

        // -------------------------------------------------
        // ตอบกลับ Frontend
        // -------------------------------------------------

        return res.status(201).json({
            message:
                "Verification code sent to your email",

            emailVerificationRequired: true,

            expiresAt: verificationExpires,

            user
        });

    } catch (error) {
        // -------------------------------------------------
        // Rollback เมื่อ Transaction ยังไม่สำเร็จ
        // -------------------------------------------------

        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Rollback Error:",
                    rollbackError
                );
            }
        }

        // ลบรูปเฉพาะเมื่อฐานข้อมูลยังไม่ได้อ้างถึงรูปนั้น
        if (
            savedImagePath &&
            !savedImageReferenced
        ) {
            await deleteProfileImage(savedImagePath);
        }

        console.error(
            "Register Error:",
            error
        );

        if (res.headersSent) {
            return;
        }

        return res.status(
            error.statusCode || 500
        ).json({
            message:
                error.statusCode === 400
                    ? error.message
                    : "Server Error"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};


// =========================================================
// Verify Email
// =========================================================

exports.verifyEmail = async (req, res) => {
    try {
        const {
            email,
            verificationCode
        } = req.body;

        // ตรวจสอบข้อมูล
        if (!email || !verificationCode) {
            return res.status(400).json({
                message:
                    "Email and verification code are required"
            });
        }

        // ค้นหา User
        const result = await pool.query(
            `
            SELECT
                id,
                name,
                email,
                email_verified,
                verification_code,
                verification_expires,
                role,
                created_at,
                profile_image
            FROM users
            WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = result.rows[0];

        if (user.email_verified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        // ตรวจสอบวันหมดอายุ OTP
        if (
            !user.verification_expires ||
            new Date() > new Date(user.verification_expires)
        ) {
            return res.status(400).json({
                message:
                    "Verification code has expired"
            });
        }

        // ตรวจสอบ OTP
        if (
            String(verificationCode) !==
            String(user.verification_code)
        ) {
            return res.status(400).json({
                message: "Invalid verification code"
            });
        }

        // ยืนยัน Email
        const verifiedUser = await pool.query(
            `
            UPDATE users
            SET
                email_verified = TRUE,
                verification_code = NULL,
                verification_expires = NULL
            WHERE id = $1
            RETURNING
                id,
                name,
                email,
                email_verified,
                role,
                created_at,
                profile_image
            `,
            [user.id]
        );

        return res.status(200).json({
            message: "Email verified successfully",
            user: verifiedUser.rows[0]
        });

    } catch (error) {
        console.error(
            "Verify Email Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error"
        });
    }
};


// =========================================================
// Login
// =========================================================

exports.login = async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body;

        // ตรวจสอบข้อมูล
        if (!email || !password) {
            return res.status(400).json({
                message:
                    "Email and password are required"
            });
        }

        // ค้นหา User
        const result = await pool.query(
            `
            SELECT
                id,
                name,
                email,
                password_hash,
                email_verified,
                role,
                created_at,
                profile_image
            FROM users
            WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message:
                    "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // ตรวจสอบ Password
        if (password !== user.password_hash) {
            return res.status(401).json({
                message:
                    "Invalid email or password"
            });
        }

        // ตรวจสอบ Email Verification
        if (!user.email_verified) {
            return res.status(403).json({
                message:
                    "Please verify your email before logging in",

                emailVerificationRequired: true
            });
        }

        // Login สำเร็จ
        // =========================================================
// Login สำเร็จ — สร้าง JWT
// =========================================================

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");

    return res.status(500).json({
        message: "Server configuration error"
    });
}

const token = jwt.sign(
    {
        userId: user.id,
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        algorithm: "HS256"
    }
);

return res.status(200).json({
    message: "Login successful",

    token,

    user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        profile_image: user.profile_image
    }
});

    } catch (error) {
        console.error(
            "Login Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error"
        });
    }
};


// =========================================================
// Heartbeat
// =========================================================

exports.heartbeat = async (req, res) => {
    try {
        const {
            userId
        } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "User ID is required"
            });
        }

        const result = await pool.query(
            `
            UPDATE users
            SET last_seen = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING
                id,
                name,
                last_seen
            `,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Heartbeat updated",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(
            "Heartbeat Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error"
        });
    }
};


// =========================================================
// Resend Verification OTP
// =========================================================

exports.resendOtp = async (req, res) => {
    try {
        const {
            email
        } = req.body;

        // ตรวจสอบข้อมูล
        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        // ค้นหา User
        const result = await pool.query(
            `
            SELECT
                id,
                name,
                email,
                email_verified
            FROM users
            WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = result.rows[0];

        if (user.email_verified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        // สร้าง OTP ใหม่
        const verificationCode =
            generateVerificationCode();

        // คงระยะเวลาหมดอายุเดิมไว้ที่ 1 นาที
        const verificationExpires =
            new Date(Date.now() + 60 * 1000);

        // บันทึก OTP ใหม่
        await pool.query(
            `
            UPDATE users
            SET
                verification_code = $1,
                verification_expires = $2
            WHERE id = $3
            `,
            [
                verificationCode,
                verificationExpires,
                user.id
            ]
        );

        // ส่ง OTP ไปยัง Email
        console.log("กำลังส่ง OTP ใหม่...");
        console.log("Email:", email);

        await sendVerificationEmail(
            email,
            verificationCode
        );

        console.log("ส่ง OTP ใหม่สำเร็จ!");

        return res.status(200).json({
            message:
                "Verification code resent successfully",

            emailVerificationRequired: true,

            expiresAt: verificationExpires
        });

    } catch (error) {
        console.error(
            "Resend OTP Error:",
            error
        );

        return res.status(500).json({
            message: "Server Error"
        });
    }
};
