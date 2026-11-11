const pool = require("../config/db");

// =====================================================
// ดึงรายการบทเรียนตามหมวดภาษา
// GET /api/categories/:id/lessons
// =====================================================
const getLessonsByCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT
                id,
                category_id,
                title,
                order_index
            FROM lessons
            WHERE category_id = $1 AND is_published
              AND EXISTS (SELECT 1 FROM categories WHERE id = $1 AND is_published)
            ORDER BY order_index, id
            `,
            [id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(
            "Get Lessons By Category Error:",
            error
        );

        res.status(500).json({
            message: "Database Error"
        });
    }
};

// =====================================================
// ดึงรายละเอียดบทเรียน พร้อมเนื้อหาและตัวอย่างโค้ด
// =====================================================
const getLessonById = async (req, res) => {
    try {
        const { id } = req.params;

        const lessonResult = await pool.query(
            `
            SELECT
                id,
                category_id,
                title,
                order_index
            FROM lessons
            WHERE id = $1 AND is_published
              AND EXISTS (SELECT 1 FROM categories WHERE id = lessons.category_id AND is_published)
            `,
            [id]
        );

        if (lessonResult.rows.length === 0) {
            return res.status(404).json({
                message: "Lesson not found"
            });
        }

        const contentsResult = await pool.query(
            `
            SELECT
                id,
                lesson_id,
                content,
                example_code,
                example_html,
                example_image,
                order_index
            FROM lesson_contents
            WHERE lesson_id = $1
            ORDER BY order_index
            `,
            [id]
        );

        res.json({
            ...lessonResult.rows[0],
            contents: contentsResult.rows
        });
    } catch (error) {
        console.error(
            "Get Lesson By ID Error:",
            error
        );

        res.status(500).json({
            message: "Database Error"
        });
    }
};

// ส่งออกทั้งสองฟังก์ชันให้ Routes เรียกใช้
module.exports = {
    getLessonsByCategory,
    getLessonById
};