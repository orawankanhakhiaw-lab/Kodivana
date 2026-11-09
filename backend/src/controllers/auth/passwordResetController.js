const pool = require('../../config/db');
const { randomInt, createHmac, timingSafeEqual } = require('crypto');
const { hashPassword } = require('../../services/passwordService');
const { sendPasswordResetEmail } = require('../../../services/emailService');

const GENERIC = 'หากอีเมลนี้ยืนยันบัญชีแล้ว ระบบจะส่ง OTP สำหรับตั้งรหัสผ่านใหม่ กรุณาตรวจกล่องจดหมายและสแปม';
const INVALID = 'OTP ไม่ถูกต้อง หมดอายุ หรือใช้ไม่ได้แล้ว กรุณาตรวจสอบหรือขอรหัสใหม่';
const TEN_MINUTES = 10 * 60 * 1000;

const limits = new Map();

function limiter(action) {
    return (req, res, next) => {
        const now = Date.now();
        for (const [key, item] of limits) if (item.until <= now) limits.delete(key);
        const key = `${action}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
        let item = limits.get(key);
        if (!item) {
            if (limits.size >= 10000) return res.status(429).json({ message: 'มีคำขอจำนวนมาก กรุณาลองใหม่ภายหลัง' });
            item = { count: 0, until: now + 15 * 60 * 1000 };
            limits.set(key, item);
        }
        if (++item.count > 60) {
            res.set('Retry-After', String(Math.ceil((item.until - now) / 1000)));
            return res.status(429).json({ message: 'ส่งคำขอบ่อยเกินไป กรุณาลองใหม่ภายหลัง' });
        }
        next();
    };
}

function emailInput(value) {
    if (typeof value !== 'string') return null;
    const email = value.trim();
    return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function digest(userId, code) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET missing');
    return createHmac('sha256', secret).update(`codelab-password-reset-v1:${userId}:${code}`).digest('hex');
}

function equals(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== 64 || b.length !== 64) return false;
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

exports.forgotPassword = async (req, res) => {
    const email = emailInput(req.body?.email);
    if (!email) return res.status(400).json({ message: 'กรุณากรอกอีเมลให้ถูกต้อง' });
    let client, transaction = false, delivery;
    try {
        if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET missing');
        client = await pool.connect();
        await client.query('BEGIN'); transaction = true;
        const result = await client.query(
            `SELECT id, email
            FROM users WHERE email = $1 AND email_verified = TRUE FOR UPDATE`,
            [email]
        );
        const user = result.rows[0];
        if (user) {
            const state = await client.query(
                `SELECT reset_sent_at, reset_window_start, reset_send_count
                FROM password_reset_requests WHERE user_id = $1`,
                [user.id]
            );
            Object.assign(user, state.rows[0] || {});
            const now = Date.now();
            const inWindow = user.reset_window_start && now - new Date(user.reset_window_start).getTime() < 3600000;
            const recent = user.reset_sent_at && now - new Date(user.reset_sent_at).getTime() < 60000;
            if (!recent && (!inWindow || user.reset_send_count < 5)) {
                const code = String(randomInt(100000, 1000000));
                const codeHash = digest(user.id, code);
                const expires = new Date(now + TEN_MINUTES);
                await client.query(
                    `INSERT INTO password_reset_requests
                    (user_id, reset_code_hash, reset_expires, reset_attempts, reset_sent_at, reset_window_start, reset_send_count)
                    VALUES ($6, $1, $2, 0, $3, $4, $5)
                    ON CONFLICT (user_id) DO UPDATE SET
                    reset_code_hash = EXCLUDED.reset_code_hash, reset_expires = EXCLUDED.reset_expires,
                    reset_attempts = 0, reset_sent_at = EXCLUDED.reset_sent_at,
                    reset_window_start = EXCLUDED.reset_window_start, reset_send_count = EXCLUDED.reset_send_count`,
                    [
                        codeHash,
                        expires,
                        new Date(now),
                        inWindow ? user.reset_window_start : new Date(now),
                        inWindow ? user.reset_send_count + 1 : 1,
                        user.id
                    ]
                );
                delivery = { id: user.id, email: user.email, code, codeHash };
            }
        }
        await client.query('COMMIT'); transaction = false;
        client.release(); client = null;
        if (delivery) {
            try {
                await sendPasswordResetEmail(delivery.email, delivery.code);
            } catch (error) {
                // ห้ามบันทึกรหัส OTP ลง Log และห้ามลบคำขอใหม่ที่มาแทนที่แล้ว
                console.error('Password reset email failed:', error.message);
                await pool.query(
                    `UPDATE password_reset_requests SET reset_code_hash = NULL, reset_expires = NULL,
                    reset_sent_at = NULL WHERE user_id = $1 AND reset_code_hash = $2`,
                    [delivery.id, delivery.codeHash]
                );
            }
        }
        // ตอบเหมือนกันทั้งกรณีไม่มีบัญชี/บัญชียังไม่ยืนยัน/ติด cooldown
        return res.json({ message: GENERIC, retryAfter: 60 });
    } catch (error) {
        if (transaction) await client.query('ROLLBACK').catch(() => {});
        console.error('Forgot password error:', error.message);
        return res.status(500).json({ message: 'ยังไม่สามารถดำเนินการได้ กรุณาลองใหม่ภายหลัง' });
    } finally {
        client?.release();
    }
};

exports.resetPassword = async (req, res) => {
    const email = emailInput(req.body?.email);
    const code = req.body?.code;
    const password = req.body?.newPassword;
    if (!email || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: 'กรุณากรอกอีเมลและ OTP 6 หลักให้ถูกต้อง' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
        return res.status(400).json({ message: 'รหัสผ่านใหม่ต้องมีความยาว 8–128 ตัวอักษร' });
    }
    let client, transaction = false;
    try {
        client = await pool.connect();
        await client.query('BEGIN'); transaction = true;
        const result = await client.query(
            `SELECT id
            FROM users WHERE email = $1 AND email_verified = TRUE FOR UPDATE`,
            [email]
        );
        const user = result.rows[0];
        if (user) {
            const state = await client.query(
                `SELECT reset_code_hash, reset_expires, reset_attempts
                FROM password_reset_requests WHERE user_id = $1`,
                [user.id]
            );
            Object.assign(user, state.rows[0] || {});
        }
        if (
            !user?.reset_code_hash ||
            !user.reset_expires ||
            new Date(user.reset_expires).getTime() <= Date.now() ||
            user.reset_attempts >= 5
        ) {
            await client.query('COMMIT'); transaction = false;
            return res.status(400).json({ message: INVALID });
        }
        if (!equals(user.reset_code_hash, digest(user.id, code))) {
            await client.query(
                `UPDATE password_reset_requests SET reset_attempts = reset_attempts + 1,
                reset_code_hash = CASE WHEN reset_attempts >= 4 THEN NULL ELSE reset_code_hash END,
                reset_expires = CASE WHEN reset_attempts >= 4 THEN NULL ELSE reset_expires END WHERE user_id = $1`,
                [user.id]
            );
            // Commit เพื่อให้จำนวนครั้งที่กรอกผิดถูกบันทึกจริง
            await client.query('COMMIT'); transaction = false;
            return res.status(400).json({ message: INVALID });
        }
        const passwordHash = await hashPassword(password);
        await client.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [passwordHash, user.id]);
        await client.query(
            `UPDATE password_reset_requests SET reset_code_hash = NULL,
            reset_expires = NULL, reset_attempts = 0 WHERE user_id = $1`,
            [user.id]
        );
        await client.query('COMMIT'); transaction = false;
        return res.json({ message: 'ตั้งรหัสผ่านใหม่สำเร็จ กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่' });
    } catch (error) {
        if (transaction) await client.query('ROLLBACK').catch(() => {});
        console.error('Reset password error:', error.message);
        return res.status(500).json({ message: 'ไม่สามารถตั้งรหัสผ่านใหม่ได้ กรุณาลองใหม่' });
    } finally {
        client?.release();
    }
};

exports.forgotLimiter = limiter('forgot');
exports.resetLimiter = limiter('reset');