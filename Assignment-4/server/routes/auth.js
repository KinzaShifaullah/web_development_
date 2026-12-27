const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db");

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
// At least 8 characters with a letter, a number and a symbol
const STRONG = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;
const text = (value) => (typeof value === "string" ? value.trim() : "");

const session = (user) => ({
    token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "2h" }),
    user: { id: user.id, name: user.name, email: user.email }
});

router.post("/register", async (req, res, next) => {
    const name = text(req.body?.name);
    const email = text(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (name.length < 3 || name.length > 50 || !EMAIL.test(email) || email.length > 255 ||
        !STRONG.test(password) || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ error: "Enter a name (3 to 50 characters), a valid email and a password of 8+ characters with a letter, number and symbol." });
    }
    try {
        const hash = await bcrypt.hash(password, 10);
        const { rows } = await pool.query(
            "INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email",
            [name, email, hash]
        );
        res.status(201).json(session(rows[0]));
    } catch (err) {
        if (err.code === "23505") return res.status(409).json({ error: "This email is already registered." });
        next(err);
    }
});

router.post("/login", async (req, res, next) => {
    const email = text(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
    try {
        const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        const ok = rows[0] && (await bcrypt.compare(password, rows[0].password_hash));
        if (!ok) return res.status(401).json({ error: "Wrong email or password." });
        res.json(session(rows[0]));
    } catch (err) { next(err); }
});

module.exports = router;
