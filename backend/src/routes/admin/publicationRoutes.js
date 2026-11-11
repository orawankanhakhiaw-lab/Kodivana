const express = require("express");
const pool = require("../../config/db");

const router = express.Router();
const tables = new Map([
    ["categories", "categories"],
    ["lessons", "lessons"],
    ["exercises", "exercises"],
]);

router.get("/categories", async (_req, res, next) => {
    try {
        const result = await pool.query("SELECT * FROM categories ORDER BY id");
        res.json(result.rows);
    } catch (error) {
        next(error);
    }
});

router.get("/", async (_req, res, next) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT coalesce(json_agg(c ORDER BY c.id), '[]') FROM (
                    SELECT id, name, is_published FROM categories
                ) c) AS categories,
                (SELECT coalesce(json_agg(l ORDER BY l.order_index, l.id), '[]') FROM (
                    SELECT id, category_id, title, order_index, is_published FROM lessons
                ) l) AS lessons,
                (SELECT coalesce(json_agg(e ORDER BY e.id), '[]') FROM (
                    SELECT id, lesson_id, type, is_published FROM exercises
                ) e) AS exercises
        `);
        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

router.patch("/:kind/:id", async (req, res, next) => {
    const table = tables.get(req.params.kind);
    const id = Number(req.params.id);
    const published = req.body?.is_published;
    if (!table || !Number.isSafeInteger(id) || id < 1 || id > 2147483647 || typeof published !== "boolean") {
        return res.status(400).json({ message: "ข้อมูลสถานะเผยแพร่ไม่ถูกต้อง" });
    }
    try {
        const result = await pool.query(
            `UPDATE ${table} SET is_published = $1 WHERE id = $2 RETURNING id, is_published`,
            [published, id]
        );
        if (!result.rowCount) return res.status(404).json({ message: "ไม่พบรายการ" });
        return res.json(result.rows[0]);
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
