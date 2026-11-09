const { hashPassword, verifyPassword } = require("../../services/passwordService");
const pool = require("../../config/db");

const {
    sendVerificationEmail,
    sendAdminLoginEmail,
} = require("../../../services/emailService");

const jwt = require("jsonwebtoken");
const { createHmac, randomInt, randomUUID, timingSafeEqual } = require("node:crypto");

// ใช้ที่เก็บรูปเดียวกับหน้าแก้ไขโปรไฟล์
const {
    saveProfileImage,
    deleteProfileImage,
} = require("../../services/profileImageService");

// =========================================================
// สร้าง OTP 6 หลัก
// =========================================================

const generateVerificationCode = () => {
    return Math.floor(
        100000 + Math.random() * 900000
    ).toString();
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
                await hashPassword(password),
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

const ADMIN_OTP_ATTEMPTS = 5;

function loginResponse(user, adminOtpVerified = false) {
    const claims = { userId: user.id, role: user.role };
    if (adminOtpVerified) claims.adminOtpVerified = true;

    const token = jwt.sign(claims, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        algorithm: "HS256"
    });

    return {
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
    };
}

function adminCodeDigest(challengeId, passwordHash, code) {
    return createHmac("sha256", process.env.JWT_SECRET)
        .update(JSON.stringify(["kodivana-admin-login", challengeId, passwordHash, code]))
        .digest("hex");
}

async function startAdminLogin(user, res) {
    const challengeId = randomUUID();
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const digest = adminCodeDigest(challengeId, user.password_hash, code);

    const result = await pool.query(
        `INSERT INTO admin_login_challenges
            (user_id, challenge_id, code_digest, sent_at, expires_at)
         VALUES ($1, $2, $3, now(), now() + interval '5 minutes')
         ON CONFLICT (user_id) DO UPDATE SET
            challenge_id = EXCLUDED.challenge_id,
            code_digest = EXCLUDED.code_digest,
            sent_at = EXCLUDED.sent_at,
            expires_at = EXCLUDED.expires_at,
            attempts = 0,
            consumed_at = NULL
         WHERE admin_login_challenges.sent_at <= now() - interval '60 seconds'
         RETURNING challenge_id`,
        [user.id, challengeId, digest]
    );

    if (!result.rowCount) {
        res.set("Retry-After", "60");
        return res.status(429).json({ message: "กรุณารออย่างน้อย 60 วินาทีหลังขอรหัสล่าสุดก่อนลองใหม่" });
    }

    try {
        await sendAdminLoginEmail(user.email, code);
    } catch (error) {
        console.error("Admin OTP email delivery failed:", error.name);
        return res.status(503).json({ message: "ส่งอีเมล OTP ไม่สำเร็จ กรุณารอ 60 วินาทีแล้วลองเข้าสู่ระบบใหม่" });
    }

    return res.status(202).json({
        adminOtpRequired: true,
        challengeId,
        message: "ส่ง OTP ไปยังอีเมลบัญชีแอดมินแล้ว"
    });
}

exports.verifyAdminLoginOtp = async (req, res) => {
    res.set("Cache-Control", "no-store");
    const { challengeId, code } = req.body || {};

    if (typeof challengeId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(challengeId) ||
        typeof code !== "string" || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: "ข้อมูลยืนยัน OTP ไม่ถูกต้อง" });
    }

    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        const result = await client.query(
            `SELECT u.id, u.name, u.email, u.role, u.password_hash, u.created_at, u.profile_image,
                    c.code_digest, c.attempts
             FROM admin_login_challenges c
             JOIN users u ON u.id = c.user_id
             WHERE c.challenge_id = $1 AND c.consumed_at IS NULL
                AND c.expires_at > clock_timestamp() AND c.attempts < $2
                AND u.role = 'admin' AND u.email_verified = true
             FOR UPDATE OF c, u`,
            [challengeId, ADMIN_OTP_ATTEMPTS]
        );

        const user = result.rows[0];
        if (!user) {
            await client.query("ROLLBACK");
            return res.status(401).json({ message: "รหัสหมดอายุ ใช้ไปแล้ว หรือกรอกผิดครบจำนวน กรุณาเข้าสู่ระบบใหม่" });
        }

        const expected = Buffer.from(user.code_digest, "hex");
        const provided = Buffer.from(adminCodeDigest(challengeId, user.password_hash, code), "hex");
        if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
            await client.query("UPDATE admin_login_challenges SET attempts = attempts + 1 WHERE challenge_id = $1", [challengeId]);
            await client.query("COMMIT");
            const message = user.attempts + 1 >= ADMIN_OTP_ATTEMPTS
                ? "กรอกรหัสผิดครบ 5 ครั้ง กรุณาเข้าสู่ระบบใหม่"
                : "รหัส OTP ไม่ถูกต้อง";
            return res.status(401).json({ message });
        }

        const session = loginResponse(user, true);
        const consumed = await client.query(
            "UPDATE admin_login_challenges SET consumed_at = clock_timestamp() WHERE challenge_id = $1 AND expires_at > clock_timestamp()",
            [challengeId]
        );
        if (!consumed.rowCount) {
            await client.query("ROLLBACK");
            return res.status(401).json({ message: "รหัสหมดอายุ กรุณาเข้าสู่ระบบใหม่" });
        }
        await client.query("COMMIT");
        return res.json(session);
    } catch (error) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        console.error("Admin OTP verification failed:", error.name);
        return res.status(503).json({ message: "ไม่สามารถยืนยัน OTP ได้ในขณะนี้" });
    } finally {
        client?.release();
    }
};

exports.login = async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body;

        // ตรวจสอบข้อมูล
        if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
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
        if (!(await verifyPassword(password, user.password_hash))) {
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

        // ยกระดับบัญชีเดิมเป็นรหัสผ่านแฮชเมื่อเข้าสู่ระบบสำเร็จ
        if (!String(user.password_hash).startsWith("codelab-scrypt-v1$")) {
            const upgradedHash = await hashPassword(password);
            const upgraded = await pool.query(
                "UPDATE users SET password_hash = $1 WHERE id = $2 AND password_hash = $3",
                [upgradedHash, user.id, user.password_hash]
            );
            if (upgraded.rowCount === 0) {
                return res.status(401).json({ message: "รหัสผ่านมีการเปลี่ยนแปลง กรุณาเข้าสู่ระบบใหม่" });
            }
            user.password_hash = upgradedHash;
        }

        res.set("Cache-Control", "no-store");

        if (user.role === "admin") {
            return await startAdminLogin(user, res);
        }

        return res.json(loginResponse(user));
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
