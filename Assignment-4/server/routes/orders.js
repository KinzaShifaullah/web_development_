const router = require("express").Router();
const { pool } = require("../db");
const auth = require("../middleware/auth");

router.post("/", auth, async (req, res, next) => {
    const items = req.body?.items;
    const phone = String(req.body?.phone || "").replace(/[\s-]/g, "");
    const address = String(req.body?.address || "").trim();

    const validItems = Array.isArray(items) && items.length > 0 && items.length <= 100 && items.every(
        (i) => i && Number.isInteger(i.id) && i.id > 0 && i.id <= 1000000 &&
               Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 100
    );
    if (!validItems) return res.status(400).json({ error: "Your cart is empty or has an invalid quantity (maximum 100)." });
    if (!/^(?:\+92|0)3\d{9}$/.test(phone) || address.length < 10 || address.length > 150) {
        return res.status(400).json({ error: "Enter a valid phone number and address." });
    }

    let client;
    try {
        client = await pool.connect();
        // Prices come from the database, never from the browser
        const ids = items.map((i) => i.id);
        const { rows } = await client.query("SELECT id, price FROM products WHERE id = ANY($1)", [ids]);
        const prices = new Map(rows.map((p) => [p.id, p.price]));
        if (!ids.every((id) => prices.has(id))) return res.status(400).json({ error: "A product in your cart no longer exists." });

        const subtotal = items.reduce((sum, i) => sum + prices.get(i.id) * i.quantity, 0);
        const shipping = subtotal > 10000 ? 0 : 250;
        const total = subtotal + shipping;

        await client.query("BEGIN");
        const order = await client.query(
            "INSERT INTO orders (user_id, phone, address, subtotal, shipping, total) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id",
            [req.user.id, phone, address, subtotal, shipping, total]
        );
        for (const i of items) {
            await client.query(
                "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1,$2,$3,$4)",
                [order.rows[0].id, i.id, i.quantity, prices.get(i.id)]
            );
        }
        await client.query("COMMIT");
        res.status(201).json({ orderId: order.rows[0].id, subtotal, shipping, total });
    } catch (err) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        next(err);
    } finally {
        client?.release();
    }
});

module.exports = router;
