const pool = require("../config/db");

// =====================================================
// GET USER PROGRESS
// =====================================================

exports.getUserProgress = async (req, res) => {
    try {

        const { user_id } = req.params;

        const result = await pool.query(
            `
            SELECT
                user_id,
                lesson_id,
                completed,
                completed_at,
                submitted_codes
            FROM user_progress
            WHERE user_id = $1
            ORDER BY lesson_id
            `,
            [user_id]
        );

        res.json({
            success: true,
            progress: result.rows
        });

    } catch (error) {

        console.error("Get User Progress Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};


// =====================================================
// COMPLETE LESSON
// =====================================================

exports.completeLesson = async (req, res) => {
    try {

        const {
            user_id,
            lesson_id
        } = req.body;

        if (!user_id || !lesson_id) {

            return res.status(400).json({
                success: false,
                message: "user_id and lesson_id are required"
            });

        }

        const result = await pool.query(
            `
            INSERT INTO user_progress
            (
                user_id,
                lesson_id,
                completed,
                completed_at
            )
            VALUES
            ($1, $2, true, NOW())

            ON CONFLICT (user_id, lesson_id)

            DO UPDATE SET
                completed = true,
                completed_at = NOW()

            RETURNING
                id,
                user_id,
                lesson_id,
                completed,
                completed_at
            `,
            [
                user_id,
                lesson_id
            ]
        );

        res.json({
            success: true,
            progress: result.rows[0]
        });

    } catch (error) {

        console.error("Complete Lesson Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};