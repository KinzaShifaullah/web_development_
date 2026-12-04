const path = require("path");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const products = require("./data/products");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");
app.use(express.static(path.join(__dirname, "public")));

// 3490 -> "Rs. 3,490" (usable in every view)
app.locals.formatPrice = (n) => "Rs. " + n.toLocaleString("en-US");

app.get("/", (req, res) => {
  res.render("index", {
    title: "The Art of Fragrance",
    men: products.filter((p) => p.category === "men"),
    women: products.filter((p) => p.category === "women"),
    unisex: products.filter((p) => p.category === "unisex"),
  });
});

app.get("/product/:id", (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).send("Product not found");
  res.render("product", { title: product.name, product });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`VELORA running on http://localhost:${PORT}`));
