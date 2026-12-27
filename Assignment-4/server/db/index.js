const fs = require("fs");
const path = require("path");
const { Pool, Client } = require("pg");

const config = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "velora"
};
const pool = new Pool(config);

// Creates the database, the tables and the products on the first run
async function initDatabase() {
    const admin = new Client({ ...config, database: "postgres" });
    await admin.connect();
    const found = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [config.database]);
    if (found.rowCount === 0) await admin.query(`CREATE DATABASE "${config.database.replace(/"/g, "")}"`);
    await admin.end();

    await pool.query(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8"));
    for (const p of require("./seed.json")) {
        await pool.query(
            `INSERT INTO products (id, name, price, category, image, description, character)
             VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
            [p.id, p.name, p.price, p.category, p.image, JSON.stringify(p.description), p.character]
        );
    }
}

module.exports = { pool, initDatabase };
