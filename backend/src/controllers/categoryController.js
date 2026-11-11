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

module.exports = {
    getCategories
};