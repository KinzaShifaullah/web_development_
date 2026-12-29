const router = require("express").Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q } = require("../config");

router.get("/", async (req, res, next) => {
    try {
        const products = await Product.find();
        res.render("index", { title: "VELORA | The Art of Fragrance", products });
    } catch (err) { next(err); }
});

router.get("/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
        if (!product) {
            return res.status(404).render("error", { title: "Product not found", code: 404, message: "We could not find that fragrance." });
        }
        res.render("product", { title: `VELORA | ${product.name}`, product, maxQty: Math.min(Q, product.stock) });
    } catch (err) { next(err); }
});

module.exports = router;
