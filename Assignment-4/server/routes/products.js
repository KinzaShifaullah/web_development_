const router = require("express").Router();
const { pool } = require("../db");

router.get("/", async (req, res, next) => {
    try {
        const { rows } = await pool.query("SELECT * FROM products ORDER BY id");
        res.json(rows);
    } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
    if (!/^[1-9]\d{0,8}$/.test(req.params.id)) return res.status(400).json({ error: "Invalid product ID." });
    try {
        const { rows } = await pool.query("SELECT * FROM products WHERE id = $1", [req.params.id]);
        if (!rows[0]) return res.status(404).json({ error: "Product not found." });
        res.json(rows[0]);
    } catch (err) { next(err); }
});

module.exports = router;
