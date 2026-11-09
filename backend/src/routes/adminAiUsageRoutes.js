const express = require("express");

const router = express.Router();

const pool = require("../config/db");

const authMiddleware = require(
    "../middleware/authMiddleware"
);

const TIMEZONE = "Asia/Bangkok";

// ชื่อโมเดลต้องตรงกับที่ aiService บันทึกลงฐานข้อมูล
const AI_MODELS = [
    {
        category: "basic",
        provider: "Groq",
        model:
            process.env.AI_USAGE_BASIC_MODEL ||
            "openai/gpt-oss-20b",
        usageType: "feedback"
    },
    {
        category: "challenge",
        provider: "Groq",
        model:
            process.env.AI_USAGE_CHALLENGE_MODEL ||
            "qwen/qwen3.8-27b",
        usageType: "feedback"
    },
    {
        category: "chat",
        provider: "Gemini",
        model:
            process.env.AI_USAGE_CHAT_MODEL ||
            "gemini-3.5-flash-lite",
        usageType: "chat"
    }
];

// ==========================================
// ตรวจสอบสิทธิ์
// ==========================================

router.use(authMiddleware);

router.use((req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "ไม่มีสิทธิ์เข้าถึงข้อมูลนี้"
        });
    }

    next();
});

// ==========================================
// Helpers
// ==========================================

function getDays(value) {
    return Number(value) === 30 ? 30 : 7;
}

function parsePositiveInteger(value) {
    const number = Number(value);

    return Number.isSafeInteger(number) &&
        number > 0
        ? number
        : null;
}

// อ่านโควต้า API จาก Environment
// ถ้ายังไม่ได้ตั้งค่า จะไม่แสดงตัวเลขโควต้าที่คาดเดา
function quotaConfig(category) {
    const isChat = category === "chat";
    const prefix = `AI_API_${category.toUpperCase()}`;

    const readLimit = (name, fallback) => {
        const raw = process.env[name];

        const value =
            raw === undefined || raw.trim() === ""
                ? fallback
                : Number(raw);

        return Number.isSafeInteger(value) && value >= 0
            ? value
            : null;
    };

    // ค่าตั้งต้นตามหน้าลิมิตบัญชีที่คุณส่งมา
    const limit = readLimit(
        `${prefix}_${isChat ? "RPD" : "TPD"}`,
        isChat ? 500 : 200000
    );

    const mode =
        process.env[`${prefix}_WINDOW`] ||
        (isChat ? "calendar" : "");

    const timezone =
        process.env[`${prefix}_TIMEZONE`] ||
        (isChat ? "America/Los_Angeles" : "");

    let validZone = false;

    try {
        if (timezone) {
            new Intl.DateTimeFormat("en", {
                timeZone: timezone
            });

            validZone = true;
        }
    } catch {}

    return {
        configured: limit !== null,
        limit,

        unit: isChat ? "requests" : "tokens",

        tpm: isChat
            ? readLimit(`${prefix}_TPM`, 250000)
            : null,

        window_configured:
            limit !== null &&
            (
                mode === "rolling24h" ||
                (mode === "calendar" && validZone)
            ),

        mode,

        timezone:
            mode === "calendar" && validZone
                ? timezone
                : null
    };
}

// ==========================================
// GET /api/admin/ai-usage
// ==========================================

router.get("/", async (req, res) => {
    try {
        const days = getDays(req.query.days);

        // ใช้เวลาอ้างอิงเดียวกันทุก Query
        const asOf = new Date().toISOString();

        const [
            todayResult,
            dailyResult,
            usersResult
        ] = await Promise.all([
            // ----------------------------------
            // 1. ภาพรวมวันนี้ตามเวลาไทย
            // ----------------------------------
            pool.query(
                `
                SELECT
                    COUNT(*)::int
                        AS total_requests,

                    COALESCE(
                        SUM(total_tokens), 0
                    )::bigint AS total_tokens,

                    COALESCE(
                        SUM(prompt_tokens), 0
                    )::bigint AS prompt_tokens,

                    COALESCE(
                        SUM(completion_tokens), 0
                    )::bigint AS completion_tokens,

                    COUNT(DISTINCT user_id)::int
                        AS active_users

                FROM ai_usage_logs

                WHERE created_at >= (
                    (
                        $2::timestamptz
                        AT TIME ZONE $1
                    )::date::timestamp
                    AT TIME ZONE $1
                )

                AND created_at <= $2::timestamptz
                `,
                [TIMEZONE, asOf]
            ),

            // ----------------------------------
            // 2. ประวัติรายวันแยกโมเดล
            // ----------------------------------
            pool.query(
                `
                WITH dates AS (
                    SELECT
                        generate_series(
                            (
                                $3::timestamptz
                                AT TIME ZONE $1
                            )::date - ($2::int - 1),

                            (
                                $3::timestamptz
                                AT TIME ZONE $1
                            )::date,

                            INTERVAL '1 day'
                        )::date AS day
                ),

                usage AS (
                    SELECT
                        (
                            created_at
                            AT TIME ZONE $1
                        )::date AS day,

                        model,
                        usage_type,

                        COUNT(*)::int AS requests,

                        COALESCE(
                            SUM(total_tokens), 0
                        )::bigint AS total_tokens,

                        COALESCE(
                            SUM(prompt_tokens), 0
                        )::bigint AS prompt_tokens,

                        COALESCE(
                            SUM(completion_tokens), 0
                        )::bigint AS completion_tokens

                    FROM ai_usage_logs

                    WHERE created_at >= (
                        (
                            (
                                $3::timestamptz
                                AT TIME ZONE $1
                            )::date - ($2::int - 1)
                        )::timestamp
                        AT TIME ZONE $1
                    )

                    AND created_at <=
                        $3::timestamptz

                    GROUP BY 1, 2, 3
                )

                SELECT
                    TO_CHAR(
                        d.day,
                        'YYYY-MM-DD'
                    ) AS date,

                    u.model,
                    u.usage_type,

                    COALESCE(
                        u.requests, 0
                    )::int AS requests,

                    COALESCE(
                        u.total_tokens, 0
                    )::bigint AS total_tokens,

                    COALESCE(
                        u.prompt_tokens, 0
                    )::bigint AS prompt_tokens,

                    COALESCE(
                        u.completion_tokens, 0
                    )::bigint AS completion_tokens

                FROM dates d

                LEFT JOIN usage u
                    ON u.day = d.day

                ORDER BY d.day
                `,
                [TIMEZONE, days, asOf]
            ),

            // ----------------------------------
            // 3. การใช้ AI ของผู้เรียน
            // ----------------------------------
            pool.query(
                `
                SELECT
                    l.user_id,

                    COALESCE(
                        u.name,
                        'ไม่ทราบชื่อ'
                    ) AS name,

                    COUNT(*)::int AS requests,

                    COALESCE(
                        SUM(l.total_tokens), 0
                    )::bigint AS tokens

                FROM ai_usage_logs l

                LEFT JOIN users u
                    ON u.id = l.user_id

                WHERE l.user_id IS NOT NULL

                AND l.created_at >= (
                    (
                        (
                            $3::timestamptz
                            AT TIME ZONE $1
                        )::date - ($2::int - 1)
                    )::timestamp
                    AT TIME ZONE $1
                )

                AND l.created_at <=
                    $3::timestamptz

                GROUP BY
                    l.user_id,
                    u.name

                ORDER BY
                    tokens DESC,
                    l.user_id
                `,
                [TIMEZONE, days, asOf]
            )
        ]);

        const dates = [
            ...new Set(
                dailyResult.rows.map(
                    (row) => row.date
                )
            )
        ];

        // ----------------------------------
        // จัดข้อมูลให้ครบทั้งสามโมเดล
        // ----------------------------------

        const models = await Promise.all(
            AI_MODELS.map(async (config) => {
                const history = dates.map(
                    (date) => {
                        const rows =
                            dailyResult.rows.filter(
                                (row) =>
                                    row.date === date &&
                                    row.model ===
                                        config.model &&
                                    row.usage_type ===
                                        config.usageType
                            );

                        const sum = (field) =>
                            rows.reduce(
                                (total, row) =>
                                    total +
                                    Number(
                                        row[field] || 0
                                    ),
                                0
                            );

                        return {
                            date,
                            requests: sum("requests"),
                            total_tokens:
                                sum("total_tokens"),
                            prompt_tokens:
                                sum("prompt_tokens"),
                            completion_tokens:
                                sum("completion_tokens")
                        };
                    }
                );

                const current =
                    history[history.length - 1] ||
                    {};

                const quota = quotaConfig(
                    config.category
                );

                // คำนวณยอดในรอบโควต้า
                // เฉพาะเมื่อตั้งค่ารอบและลิมิตแล้ว
                if (quota.window_configured) {
                    const quotaResult =
                        await pool.query(
                            `
                            WITH bounds AS (
                                SELECT
                                    CASE
                                        WHEN $3 = 'rolling24h'
                                        THEN
                                            $5::timestamptz
                                            - INTERVAL '24 hours'
                                        ELSE (
                                            (
                                                $5::timestamptz
                                                AT TIME ZONE $4
                                            )::date::timestamp
                                            AT TIME ZONE $4
                                        )
                                    END AS start_at,

                                    CASE
                                        WHEN $3 = 'calendar'
                                        THEN (
                                            (
                                                (
                                                    $5::timestamptz
                                                    AT TIME ZONE $4
                                                )::date + 1
                                            )::timestamp
                                            AT TIME ZONE $4
                                        )
                                        ELSE NULL::timestamptz
                                    END AS resets_at
                            )

                            SELECT
                                COUNT(l.id)::int
                                    AS requests,

                                COALESCE(
                                    SUM(l.total_tokens), 0
                                )::bigint AS tokens,

                                b.start_at,
                                b.resets_at

                            FROM bounds b

                            LEFT JOIN ai_usage_logs l
                                ON l.created_at >=
                                    b.start_at

                                AND l.created_at <=
                                    $5::timestamptz

                                AND l.model = $1

                                AND l.usage_type = $2

                            GROUP BY
                                b.start_at,
                                b.resets_at
                            `,
                            [
                                config.model,
                                config.usageType,
                                quota.mode,
                                quota.timezone ||
                                    TIMEZONE,
                                asOf
                            ]
                        );

                    const usage =
                        quotaResult.rows[0] || {};

                    Object.assign(quota, {
                        used_requests: Number(usage.requests || 0),

                        used_tokens: Number(
                            usage.tokens || 0
                        ),
                        start_at: usage.start_at,
                        resets_at: usage.resets_at,
                        source: "website_usage_logs"
                    });
                }

                return {
                    ...config,

                    requests: history.reduce(
                        (total, row) =>
                            total + row.requests,
                        0
                    ),

                    total_tokens: history.reduce(
                        (total, row) =>
                            total + row.total_tokens,
                        0
                    ),

                    requests_today:
                        current.requests || 0,

                    total_tokens_today:
                        current.total_tokens || 0,

                    input_tokens_today:
                        current.prompt_tokens || 0,

                    output_tokens_today:
                        current.completion_tokens || 0,

                    quota,
                    history
                };
            })
        );

        // คงข้อมูลกราฟรวมไว้รองรับโค้ดเดิม
        const history = dates.map((date) => {
            const rows =
                dailyResult.rows.filter(
                    (row) => row.date === date
                );

            const sum = (field) =>
                rows.reduce(
                    (total, row) =>
                        total +
                        Number(row[field] || 0),
                    0
                );

            return {
                date,
                requests: sum("requests"),
                total_tokens: sum("total_tokens"),
                prompt_tokens: sum("prompt_tokens"),
                completion_tokens:
                    sum("completion_tokens")
            };
        });

        return res.json({
            timezone: TIMEZONE,
            updated_at: asOf,
            selected_days: days,
            summary: todayResult.rows[0],
            models,
            history,
            users: usersResult.rows
        });
    } catch (error) {
        console.error(
            "AI Usage Dashboard Error:",
            error
        );

        return res.status(500).json({
            message:
                "ไม่สามารถโหลดข้อมูล AI Usage ได้"
        });
    }
});

// ==========================================
// GET /api/admin/ai-usage/users/:userId/logs
// ประวัติการใช้ AI รายบุคคล
// ==========================================

router.get(
    "/users/:userId/logs",
    async (req, res) => {
        try {
            const userId =
                parsePositiveInteger(
                    req.params.userId
                );

            if (!userId) {
                return res.status(400).json({
                    message: "User ID ไม่ถูกต้อง"
                });
            }

            const days = getDays(
                req.query.days
            );

            const requestedPage =
                parsePositiveInteger(
                    req.query.page || 1
                ) || 1;

            const page = Math.min(
                requestedPage,
                100000
            );

            const limit = 20;
            const offset =
                (page - 1) * limit;

            const countResult =
                await pool.query(
                    `
                    SELECT
                        COUNT(*)::int AS total

                    FROM ai_usage_logs

                    WHERE user_id = $1

                    AND (
                        created_at
                        AT TIME ZONE $2
                    )::date >= (
                        NOW()
                        AT TIME ZONE $2
                    )::date - ($3::int - 1)
                    `,
                    [userId, TIMEZONE, days]
                );

            const logsResult =
                await pool.query(
                    `
                    SELECT
                        id,
                        user_id,
                        exercise_id,
                        usage_type,
                        language,
                        model,
                        prompt_tokens,
                        completion_tokens,
                        total_tokens,
                        created_at

                    FROM ai_usage_logs

                    WHERE user_id = $1

                    AND (
                        created_at
                        AT TIME ZONE $2
                    )::date >= (
                        NOW()
                        AT TIME ZONE $2
                    )::date - ($3::int - 1)

                    ORDER BY
                        created_at DESC,
                        id DESC

                    LIMIT $4
                    OFFSET $5
                    `,
                    [
                        userId,
                        TIMEZONE,
                        days,
                        limit,
                        offset
                    ]
                );

            const total =
                countResult.rows[0].total;

            return res.json({
                user_id: userId,
                selected_days: days,
                page,
                limit,
                total,
                total_pages:
                    Math.ceil(total / limit),
                logs: logsResult.rows
            });
        } catch (error) {
            console.error(
                "AI Usage User Logs Error:",
                error
            );

            return res.status(500).json({
                message:
                    "ไม่สามารถโหลดประวัติการใช้ AI ได้"
            });
        }
    }
);

module.exports = router;