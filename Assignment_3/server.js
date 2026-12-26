const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Basic security hardening
app.disable("x-powered-by");

// Load products safely from public/products.json
const productsPath = path.join(__dirname, "public", "products.json");
let products = [];
try {
    products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
} catch (err) {
    console.error("Failed to load products.json:", err.message);
}

// View engine setup (EJS + Express EJS Layouts)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("html", require("ejs").renderFile); // lets cart.html use the shared layout
app.use(expressLayouts);
app.set("layout", "layout");

// Static assets & JSON body parser
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// JSON API endpoint
app.get("/api/products", (req, res) => {
    res.json(products);
});

// 1. Home Page
app.get("/", (req, res) => {
    res.render("index", { title: "VELORA | The Art of Fragrance" });
});

// 2. Product Detail Page (/product/1 or /products/1 or /product?id=1)
app.get(["/product/:id?", "/products/:id?"], (req, res) => {
    const rawId = req.params.id || req.query.id;
    const requestedId = Number(rawId);

    if (!Number.isInteger(requestedId) || requestedId < 1) {
        return res.status(404).render("not-found", {
            title: "404 - Product Not Found",
            message: "The fragrance you requested could not be found."
        });
    }

    const product = products.find((p) => p.id === requestedId);
    if (!product) {
        return res.status(404).render("not-found", {
            title: "404 - Product Not Found",
            message: "We could not find a fragrance with that ID."
        });
    }

    res.render("product", {
        title: `VELORA | ${product.name}`,
        product
    });
});

// 3. Cart & Checkout Page (serves views/cart.html)
app.get(["/cart", "/cart.html"], (req, res) => {
    res.render("cart.html", { title: "VELORA | Your Shopping Cart" });
});

// 4. Catch-all 404 Handler
app.use((req, res) => {
    res.status(404).render("not-found", {
        title: "404 - Page Not Found",
        message: "The requested page is not available."
    });
});

app.listen(PORT, () => {
    console.log(`VELORA server running at http://localhost:${PORT}`);
});
