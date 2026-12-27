const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const { initDatabase } = require("./db");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Copy .env.example to .env and fill it in.");
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND = path.join(__dirname, "..", "frontend");

app.disable("x-powered-by");
app.engine("html", require("ejs").renderFile);
app.set("view engine", "ejs");
app.set("views", path.join(FRONTEND, "views"));
app.set("layout", "layout");
app.use(require("./middleware/logger"));
app.use(expressLayouts);
app.use(express.static(path.join(FRONTEND, "public")));
app.use(express.json({ limit: "20kb" }));

// REST API
app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api", (req, res) => res.status(404).json({ error: "API route not found." }));

// Pages
const page = (view, title) => (req, res) => res.render(view, { title: `VELORA | ${title}` });
app.get("/", page("index", "The Art of Fragrance"));
app.get(["/product/:id", "/products/:id"], page("product", "Product"));
app.get(["/cart", "/cart.html"], page("cart.html", "Your Shopping Cart"));
app.get("/login", page("login", "Login"));
app.get("/register", page("register", "Register"));
app.use((req, res) => res.status(404).render("not-found", { title: "404 - Page Not Found", message: "The requested page is not available." }));

app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? "Something went wrong on the server." : "Invalid request." });
});

initDatabase()
    .then(() => app.listen(PORT, () => console.log(`VELORA server running at http://localhost:${PORT}`)))
    .catch((err) => {
        console.error("Database connection failed:", err.message);
        process.exit(1);
    });
