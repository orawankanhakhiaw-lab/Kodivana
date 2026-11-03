
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================================
// Configuration
// =====================================================

const TIMEZONE = "Asia/Bangkok";

const AI_MODELS = [
    {
        category: "basic",
        provider: "Groq",
        model: "openai/gpt-oss-20b",
        usageType: "feedback"
    },
    {
        category: "challenge",
        provider: "Groq",
        model: "qwen/qwen3.8-27b",
        usageType: "feedback"
    },
    {
        category: "chat",
        provider: "Gemini",
        model: "gemini-3.5-flash-lite",
        usageType: "chat"
    }
];

// =====================================================
// Authentication + Admin Authorization
// =====================================================

router.use(authMiddleware);

router.use((req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "ไม่มีสิทธิ์เข้าถึงข้อมูลนี้"
        });
    }

    next();
});

// =====================================================
// Helpers
// =====================================================

function getDays(value) {
    return Number(value) === 30 ? 30 : 7;
}

function parsePositiveInteger(value) {
    const number = Number(value);

    if (!Number.isSafeInteger(number) || number <= 0) {
        return null;
    }

    return number;
}

// =====================================================
// GET /api/admin/ai-usage
// =====================================================

router.get("/", async (req, res) => {
    try {
        const days = getDays(req.query.days);

        const [
            todayResult,
            modelResult,
            historyResult,
            usersResult
        ] = await Promise.all([

            // ---------------------------------------------
            // 1. ภาพรวมวันนี้
            // ---------------------------------------------
            pool.query(`
                SELECT
                    COUNT(*)::int AS total_requests,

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

                WHERE
                    (created_at AT TIME ZONE $1)::date =
                    (NOW() AT TIME ZONE $1)::date
            `, [TIMEZONE]),

            // ---------------------------------------------
            // 2. สถิติแต่ละโมเดล
            //
            // total_tokens / requests:
            // ตามช่วงย้อนหลัง 7 หรือ 30 วัน
            //
            // input_tokens_today / output_tokens_today:
            // เฉพาะวันนี้ตามเวลาไทย
            // ---------------------------------------------
            pool.query(`
                SELECT
                    usage_type,
                    model,

                    COUNT(*)::int AS requests,

                    COALESCE(
                        SUM(total_tokens), 0
                    )::bigint AS total_tokens,

                    COALESCE(
                        SUM(prompt_tokens) FILTER (
                            WHERE
                                (created_at AT TIME ZONE $1)::date =
                                (NOW() AT TIME ZONE $1)::date
                        ), 0
                    )::bigint AS input_tokens_today,

                    COALESCE(
                        SUM(completion_tokens) FILTER (
                            WHERE
                                (created_at AT TIME ZONE $1)::date =
                                (NOW() AT TIME ZONE $1)::date
                        ), 0
                    )::bigint AS output_tokens_today

                FROM ai_usage_logs

                WHERE
                    (created_at AT TIME ZONE $1)::date >=
                    (NOW() AT TIME ZONE $1)::date
                        - ($2::int - 1)

                GROUP BY
                    usage_type,
                    model
            `, [TIMEZONE, days]),

            // ---------------------------------------------
            // 3. กราฟย้อนหลัง 7 / 30 วัน
            // รวมวันที่ไม่มีการใช้งานเป็น 0
            // ---------------------------------------------
            pool.query(`
                WITH dates AS (
                    SELECT
                        generate_series(
                            (NOW() AT TIME ZONE $1)::date
                                - ($2::int - 1),

                            (NOW() AT TIME ZONE $1)::date,

                            INTERVAL '1 day'
                        )::date AS usage_date
                ),

                daily_usage AS (
                    SELECT
                        (created_at AT TIME ZONE $1)::date
                            AS usage_date,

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

                    WHERE
                        (created_at AT TIME ZONE $1)::date >=
                        (NOW() AT TIME ZONE $1)::date
                            - ($2::int - 1)

                    GROUP BY 1
                )

                SELECT
                    TO_CHAR(
                        dates.usage_date,
                        'YYYY-MM-DD'
                    ) AS date,

                    COALESCE(
                        daily_usage.requests, 0
                    )::int AS requests,

                    COALESCE(
                        daily_usage.total_tokens, 0
                    )::bigint AS total_tokens,

                    COALESCE(
                        daily_usage.prompt_tokens, 0
                    )::bigint AS prompt_tokens,

                    COALESCE(
                        daily_usage.completion_tokens, 0
                    )::bigint AS completion_tokens

                FROM dates

                LEFT JOIN daily_usage
                    ON dates.usage_date =
                       daily_usage.usage_date

                ORDER BY dates.usage_date ASC
            `, [TIMEZONE, days]),

            // ---------------------------------------------
            // 4. การใช้ AI ของผู้เรียน
            // ---------------------------------------------
            pool.query(`
                SELECT
                    l.user_id,

                    COALESCE(
                        u.name, 'ไม่ทราบชื่อ'
                    ) AS name,

                    COUNT(*)::int AS requests,

                    COALESCE(
                        SUM(l.total_tokens), 0
                    )::bigint AS tokens

                FROM ai_usage_logs l

                LEFT JOIN users u
                    ON u.id = l.user_id

                WHERE
                    l.user_id IS NOT NULL

                    AND
                    (l.created_at AT TIME ZONE $1)::date >=
                    (NOW() AT TIME ZONE $1)::date
                        - ($2::int - 1)

                GROUP BY
                    l.user_id,
                    u.name

                ORDER BY
                    tokens DESC
            `, [TIMEZONE, days])
        ]);

        // จัดข้อมูลให้มีครบทั้ง 3 โมเดล
        // แม้บางโมเดลยังไม่มีประวัติการใช้งาน
        const models = AI_MODELS.map((config) => {
            const matched = modelResult.rows.find(
                (row) =>
                    row.model === config.model &&
                    row.usage_type === config.usageType
            );

            return {
                category: config.category,
                provider: config.provider,
                model: config.model,

                requests: Number(
                    matched?.requests || 0
                ),

                total_tokens: Number(
                    matched?.total_tokens || 0
                ),

                input_tokens_today: Number(
                    matched?.input_tokens_today || 0
                ),

                output_tokens_today: Number(
                    matched?.output_tokens_today || 0
                )
            };
        });

        return res.json({
            timezone: TIMEZONE,
            updated_at: new Date().toISOString(),
            selected_days: days,

            summary: todayResult.rows[0],

            models,

            history: historyResult.rows,

            users: usersResult.rows
        });

    } catch (error) {
        console.error(
            "AI Usage Dashboard Error:",
            error
        );

        return res.status(500).json({
            message: "ไม่สามารถโหลดข้อมูล AI Usage ได้"
        });
    }
});

// =====================================================
// GET /api/admin/ai-usage/users/:userId/logs
// ประวัติการใช้ AI รายบุคคล
// =====================================================

router.get("/users/:userId/logs", async (req, res) => {
    try {
        const userId = parsePositiveInteger(
            req.params.userId
        );

        if (!userId) {
            return res.status(400).json({
                message: "User ID ไม่ถูกต้อง"
            });
        }

        const days = getDays(req.query.days);

        const requestedPage = parsePositiveInteger(
            req.query.page || 1
        ) || 1;

        const page = Math.min(
            requestedPage,
            100000
        );

        const limit = 20;
        const offset = (page - 1) * limit;

        const countResult = await pool.query(`
            SELECT
                COUNT(*)::int AS total

            FROM ai_usage_logs

            WHERE
                user_id = $1

                AND
                (created_at AT TIME ZONE $2)::date >=
                (NOW() AT TIME ZONE $2)::date
                    - ($3::int - 1)
        `, [userId, TIMEZONE, days]);

        const logsResult = await pool.query(`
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

            WHERE
                user_id = $1

                AND
                (created_at AT TIME ZONE $2)::date >=
                (NOW() AT TIME ZONE $2)::date
                    - ($3::int - 1)

            ORDER BY
                created_at DESC,
                id DESC

            LIMIT $4
            OFFSET $5
        `, [
            userId,
            TIMEZONE,
            days,
            limit,
            offset
        ]);

        const total = countResult.rows[0].total;

        return res.json({
            user_id: userId,
            selected_days: days,
            page,
            limit,
            total,
            total_pages: Math.ceil(total / limit),
            logs: logsResult.rows
        });

    } catch (error) {
        console.error(
            "AI Usage User Logs Error:",
            error
        );

        return res.status(500).json({
            message: "ไม่สามารถโหลดประวัติการใช้ AI ได้"
        });
    }
});

module.exports = router;
