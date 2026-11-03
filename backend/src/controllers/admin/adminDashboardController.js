const pool = require("../../config/db");

// =========================================================
// แปลง HTML เป็นข้อความธรรมดา
// =========================================================
const stripHtml = (html) => {
    if (!html) {
        return "";
    }

    return html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, " ")
        .trim();
};

// =========================================================
// ตัดข้อความโจทย์สำหรับแสดงบนแดชบอร์ด
// =========================================================
const getShortQuestion = (question, maxLength = 100) => {
    const text = stripHtml(question);

    if (text.length <= maxLength) {
        return text;
    }

    return text.substring(0, maxLength).trim() + "...";
};

// =========================================================
// ข้อมูลภาพรวมแดชบอร์ด
// =========================================================
const getDashboardSummary = async (req, res) => {
    try {
        // 1. จำนวนบทเรียนแยกตามภาษา
        const lessons = await pool.query(`
            SELECT
                c.name,
                COUNT(l.id) AS total
            FROM categories c
            LEFT JOIN lessons l
                ON c.id = l.category_id
            GROUP BY c.id, c.name
            ORDER BY c.id;
        `);

        // 2. จำนวนแบบฝึกหัดแยกตามภาษา
        const exercises = await pool.query(`
            SELECT
                c.name,
                COUNT(e.id) AS total
            FROM categories c
            LEFT JOIN lessons l
                ON c.id = l.category_id
            LEFT JOIN exercises e
                ON l.id = e.lesson_id
            GROUP BY c.id, c.name
            ORDER BY c.id;
        `);

        // 3. จำนวนเงื่อนไขตรวจแยกตามภาษา
        const testcases = await pool.query(`
            SELECT
                c.name,
                COUNT(t.id) AS total
            FROM categories c
            LEFT JOIN lessons l
                ON c.id = l.category_id
            LEFT JOIN exercises e
                ON l.id = e.lesson_id
            LEFT JOIN test_cases t
                ON e.id = t.exercise_id
            GROUP BY c.id, c.name
            ORDER BY c.id;
        `);

        // 4. จำนวนแบบฝึกหัดแยกตามประเภท
        const exerciseTypes = await pool.query(`
            SELECT
                type,
                COUNT(*) AS total
            FROM exercises
            GROUP BY type;
        `);

        // 5. จำนวนสมาชิกผู้เรียน
        const members = await pool.query(`
            SELECT
                COUNT(*) AS total
            FROM users
            WHERE role = 'user';
        `);

        // 6. รวมจำนวนทั้งหมด
        const totalLessons = lessons.rows.reduce(
            (sum, item) => sum + Number(item.total),
            0
        );

        const totalExercises = exercises.rows.reduce(
            (sum, item) => sum + Number(item.total),
            0
        );

        const totalTestcases = testcases.rows.reduce(
            (sum, item) => sum + Number(item.total),
            0
        );

        const basicExercises = Number(
            exerciseTypes.rows.find(
                (item) => item.type === "basic"
            )?.total || 0
        );

        const challengeExercises = Number(
            exerciseTypes.rows.find(
                (item) => item.type === "challenge"
            )?.total || 0
        );

        const totalMembers = Number(
            members.rows[0]?.total || 0
        );

        // 7. กิจกรรมล่าสุด
        const activities = await pool.query(`
            SELECT
                id,
                action,
                target_type,
                target_id,
                description,
                created_at
            FROM admin_activities
            ORDER BY created_at DESC
            LIMIT 20;
        `);

        // 8. สมาชิกที่กำลังออนไลน์
        const onlineMembers = await pool.query(`
            SELECT
                id,
                name,
                email,
                last_seen
            FROM users
            WHERE
                role = 'user'
                AND last_seen >=
                    CURRENT_TIMESTAMP - INTERVAL '2 minutes'
            ORDER BY last_seen DESC;
        `);

        // 9. บทเรียนที่ยังไม่มีแบบฝึกหัด
        const lessonsWithoutExercises = await pool.query(`
            SELECT
                l.id,
                l.title
            FROM lessons l
            LEFT JOIN exercises e
                ON e.lesson_id = l.id
            WHERE e.id IS NULL
            ORDER BY l.id;
        `);

        // 10. แบบฝึกหัดที่ยังไม่มีเงื่อนไขตรวจ
        const exercisesWithoutTestcases = await pool.query(`
            SELECT
                e.id,
                e.question,
                l.title AS lesson_title
            FROM exercises e
            JOIN lessons l
                ON l.id = e.lesson_id
            LEFT JOIN test_cases t
                ON t.exercise_id = e.id
            WHERE t.id IS NULL
            ORDER BY e.id;
        `);

        // 11. รายการที่ต้องตรวจสอบ
        const warnings = [
            ...lessonsWithoutExercises.rows.map((item) => ({
                type: "lesson_no_exercise",
                target_id: item.id,
                title: item.title,
                message:
                    `บทเรียน "${item.title}" ยังไม่มีแบบฝึกหัด`,
            })),

            ...exercisesWithoutTestcases.rows.map((item) => {
                const shortQuestion = getShortQuestion(
                    item.question
                );

                return {
                    type: "exercise_no_testcase",
                    target_id: item.id,
                    title: shortQuestion,
                    lesson_title: item.lesson_title,
                    message:
                        `แบบฝึกหัด "${shortQuestion}" ยังไม่มีเงื่อนไขตรวจสอบ`,
                };
            }),
        ];

        // =====================================================
        // 12. ความคืบหน้าของสมาชิกผู้เรียน
        //
        // แต่ละภาษา:
        // จำนวนบทเรียนที่ผ่าน / บทเรียนทั้งหมดของภาษานั้น × 100
        //
        // ภาพรวม:
        // จำนวนบทเรียนที่ผ่านทั้งสามภาษา /
        // จำนวนบทเรียนทั้งหมดทั้งสามภาษา × 100
        //
        // นับเฉพาะ completed = true
        // ใช้ DISTINCT เพื่อไม่นับบทเรียนเดิมซ้ำ
        // =====================================================
        const learnerProgressResult = await pool.query(`
            WITH curriculum AS (
                SELECT
                    l.id,
                    LOWER(c.name) AS language
                FROM lessons l
                JOIN categories c
                    ON c.id = l.category_id
                WHERE LOWER(c.name) IN (
                    'html',
                    'css',
                    'javascript'
                )
            ),

            totals AS (
                SELECT
                    COUNT(*) AS total_all,

                    COUNT(*) FILTER (
                        WHERE language = 'html'
                    ) AS total_html,

                    COUNT(*) FILTER (
                        WHERE language = 'css'
                    ) AS total_css,

                    COUNT(*) FILTER (
                        WHERE language = 'javascript'
                    ) AS total_js

                FROM curriculum
            ),

            completed_counts AS (
                SELECT
                    u.id,
                    u.name,
                    u.email,

                    COUNT(DISTINCT l.id) AS completed_all,

                    COUNT(DISTINCT l.id) FILTER (
                        WHERE l.language = 'html'
                    ) AS completed_html,

                    COUNT(DISTINCT l.id) FILTER (
                        WHERE l.language = 'css'
                    ) AS completed_css,

                    COUNT(DISTINCT l.id) FILTER (
                        WHERE l.language = 'javascript'
                    ) AS completed_js

                FROM users u

                LEFT JOIN user_progress p
                    ON p.user_id = u.id
                    AND p.completed = TRUE

                LEFT JOIN curriculum l
                    ON l.id = p.lesson_id

                WHERE u.role = 'user'

                GROUP BY
                    u.id,
                    u.name,
                    u.email
            )

            SELECT
                m.id,
                m.name,
                m.email,

                COALESCE(
                    ROUND(
                        100.0 * m.completed_html /
                        NULLIF(t.total_html, 0),
                        2
                    ),
                    0
                ) AS html,

                COALESCE(
                    ROUND(
                        100.0 * m.completed_css /
                        NULLIF(t.total_css, 0),
                        2
                    ),
                    0
                ) AS css,

                COALESCE(
                    ROUND(
                        100.0 * m.completed_js /
                        NULLIF(t.total_js, 0),
                        2
                    ),
                    0
                ) AS javascript,

                COALESCE(
                    ROUND(
                        100.0 * m.completed_all /
                        NULLIF(t.total_all, 0),
                        2
                    ),
                    0
                ) AS overall

            FROM completed_counts m
            CROSS JOIN totals t

            ORDER BY
                overall DESC,
                m.name ASC NULLS LAST,
                m.id ASC;
        `);

        // PostgreSQL ส่ง numeric เป็นข้อความ
        // จึงแปลงเปอร์เซ็นต์เป็นตัวเลขก่อนส่งให้ React
        const learnerProgress = learnerProgressResult.rows.map(
            (member) => ({
                ...member,
                html: Number(member.html),
                css: Number(member.css),
                javascript: Number(member.javascript),
                overall: Number(member.overall),
            })
        );

        // 13. ส่งข้อมูลกลับไปยังหน้าแดชบอร์ด
        res.json({
            summary: {
                lessons: totalLessons,
                exercises: totalExercises,
                testcases: totalTestcases,
                basicExercises,
                challengeExercises,
                members: totalMembers,
            },

            lessons: lessons.rows,
            exercises: exercises.rows,
            testcases: testcases.rows,
            activities: activities.rows,
            warnings,
            learnerProgress,
            onlineMembers: onlineMembers.rows,
        });
    } catch (error) {
        console.error(
            "Get Dashboard Summary Error:",
            error
        );

        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ดึงบทเรียนทั้งหมดสำหรับ Admin
// =========================================================
const getDashboardLessons = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                l.id,
                l.title,
                c.name AS language,
                l.order_index
            FROM lessons l
            JOIN categories c
                ON l.category_id = c.id
            ORDER BY c.id, l.order_index;
        `);

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ดึงบทเรียนตามภาษา
// =========================================================
const getLessonsByLanguage = async (req, res) => {
    try {
        const { language } = req.params;

        const result = await pool.query(
            `
            SELECT
                l.id,
                l.title,
                l.order_index
            FROM lessons l
            JOIN categories c
                ON l.category_id = c.id
            WHERE c.name = $1
            ORDER BY l.order_index;
            `,
            [language]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ดึงแบบฝึกหัดตามภาษา
// =========================================================
const getExercisesByLanguage = async (req, res) => {
    try {
        const { language } = req.params;

        const result = await pool.query(
            `
            SELECT
                e.id,
                e.question,
                e.type,
                l.title AS lesson
            FROM exercises e
            JOIN lessons l
                ON e.lesson_id = l.id
            JOIN categories c
                ON l.category_id = c.id
            WHERE c.name = $1
            ORDER BY l.order_index, e.id;
            `,
            [language]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ดึงเงื่อนไขตรวจตามภาษา
// =========================================================
const getTestCasesByLanguage = async (req, res) => {
    try {
        const { language } = req.params;

        const result = await pool.query(
            `
            SELECT
                t.id,
                l.title AS lesson,
                e.question,
                t.rule_type,
                t.error_message
            FROM test_cases t
            JOIN exercises e
                ON t.exercise_id = e.id
            JOIN lessons l
                ON e.lesson_id = l.id
            JOIN categories c
                ON l.category_id = c.id
            WHERE c.name = $1
            ORDER BY l.order_index, e.id, t.id;
            `,
            [language]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ดึงข้อมูลสมาชิกทั้งหมด โดยไม่ดึง password_hash
// =========================================================
const getMembers = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                name,
                email,
                role,
                created_at
            FROM users
            ORDER BY id;
        `);

        res.json(result.rows);
    } catch (error) {
        console.error(
            "Get Members Error:",
            error
        );

        res.status(500).json({
            message: error.message,
        });
    }
};

// =========================================================
// ลบสมาชิก
// =========================================================
const deleteMember = async (req, res) => {
    try {
        const { id } = req.params;

        // คงพฤติกรรมการลบสมาชิกของระบบเดิม
        const result = await pool.query(
            `
            DELETE FROM users
            WHERE id = $1
            RETURNING id, name, email;
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.status(200).json({
            message: "User deleted successfully",
            user: result.rows[0],
        });
    } catch (error) {
        console.error(
            "Delete Member Error:",
            error
        );

        res.status(500).json({
            message: "Server Error",
        });
    }
};

// =========================================================
// Export
// =========================================================
module.exports = {
    getDashboardSummary,
    getDashboardLessons,
    getLessonsByLanguage,
    getExercisesByLanguage,
    getTestCasesByLanguage,
    getMembers,
    deleteMember,
};