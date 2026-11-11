const pool = require("../config/db");

const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories WHERE is_published ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database Error"
        });
    }
};

const getCoursePreviews = async (_req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, name, is_published FROM categories ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Get Course Previews Error:", error);
        res.status(500).json({ message: "Database Error" });
    }
};

const getCoursePreviewLessons = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, title
             FROM lessons
             WHERE category_id = $1 AND is_published
             ORDER BY order_index, id`,
            [req.params.id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Get Course Preview Lessons Error:", error);
        res.status(500).json({ message: "Database Error" });
    }
};

module.exports = {
    getCategories,
    getCoursePreviews,
    getCoursePreviewLessons
};
