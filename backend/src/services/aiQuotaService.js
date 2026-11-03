
const pool = require("../config/db");

// ==========================================
// 1. กำหนดโควต้า Tokens ต่อวัน
// ==========================================

const DAILY_LIMITS = {
    basic: 120000,
    challenge: 120000,
    chat: 3000
};


// จำกัด Tokens สูงสุดต่อคำขอ
const MAX_TOKENS_PER_REQUEST = 2000;

// ==========================================
// 2. วันที่ปัจจุบันตามเวลาไทย
// ==========================================

function getBangkokDate() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Bangkok",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map((part) => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
}

// ==========================================
// 3. ดึงจำนวน Tokens ที่ใช้ไปวันนี้
// ==========================================

async function getUsage(client, userId, category) {
    if (!Object.prototype.hasOwnProperty.call(
        DAILY_LIMITS,
        category
    )) {
        throw new Error("Invalid AI quota category");
    }

    const result = await client.query(
        `
        SELECT
            COALESCE(
                SUM(a.total_tokens),
                0
            )::bigint AS used

        FROM ai_usage_logs a

        LEFT JOIN exercises e
            ON e.id = a.exercise_id

        WHERE a.user_id = $1

        AND (
            a.created_at AT TIME ZONE 'Asia/Bangkok'
        )::date = (
            NOW() AT TIME ZONE 'Asia/Bangkok'
        )::date

        AND (
            (
                $2 = 'chat'
                AND a.usage_type = 'chat'
            )

            OR

            (
                $2 IN ('basic', 'challenge')
                AND a.usage_type = 'feedback'
                AND e.type = $2
            )
        )
        `,
        [userId, category]
    );

    return Number(result.rows[0]?.used || 0);
}

// ==========================================
// 4. คำนวณสถานะโควต้า
// ==========================================

function calculateQuota(limit, used) {
    const safeUsed = Math.max(0, Number(used) || 0);

    const remaining = Math.max(
        0,
        limit - safeUsed
    );

    // เปอร์เซ็นต์ที่ใช้ไป
    const usedPercentage = Math.min(
        100,
        Math.max(
            0,
            Math.round((safeUsed / limit) * 100)
        )
    );

    // เปอร์เซ็นต์ที่เหลือ
    const remainingPercentage = Math.min(
        100,
        Math.max(
            0,
            Math.round((remaining / limit) * 100)
        )
    );

    return {
        limit,
        used: safeUsed,
        remaining,

        // คงชื่อเดิมเพื่อรองรับโค้ดเก่า
        percentage: remainingPercentage,

        // เพิ่มสำหรับ Frontend ใหม่
        usedPercentage,
        remainingPercentage
    };
}

// ==========================================
// 5. ดึงโควต้าทั้ง 3 ประเภท
// ==========================================

async function getQuotaStatus(userId) {
    const client = await pool.connect();

    try {
        const quotas = {};

        for (const category of Object.keys(
            DAILY_LIMITS
        )) {
            const used = await getUsage(
                client,
                userId,
                category
            );

            const limit = DAILY_LIMITS[category];

            quotas[category] = calculateQuota(
                limit,
                used
            );
        }

        return {
            date: getBangkokDate(),
            quotas
        };
    } finally {
        client.release();
    }
}

// ==========================================
// 6. Export
// ==========================================

module.exports = {
    DAILY_LIMITS,
    MAX_TOKENS_PER_REQUEST,
    getBangkokDate,
    getUsage,
    getQuotaStatus,
    calculateQuota
};
