const pool = require("../config/db");

const getLessonById = async (req, res) => {
    try {
        const { id } = req.params;
        const lessonResult = await pool.query(
            `SELECT id, category_id, title, order_index
             FROM lessons WHERE id = $1 AND is_published
               AND EXISTS (SELECT 1 FROM categories WHERE id = lessons.category_id AND is_published)`,
            [id]
        );
        if (lessonResult.rows.length === 0) {
            return res.status(404).json({ message: "Lesson not found" });
        }
        const contentsResult = await pool.query(
            `SELECT id, lesson_id, content, example_code, example_html,
                    example_description, example_image, order_index
             FROM lesson_contents WHERE lesson_id = $1
             ORDER BY order_index, id`,
            [id]
        );
        res.json({ ...lessonResult.rows[0], contents: contentsResult.rows });
    } catch (error) {
        console.error("Get Lesson Detail Error:", error);
        res.status(500).json({ message: "Database Error" });
    }
};

module.exports = { getLessonById };
