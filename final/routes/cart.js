
const router = require("express").Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q, T, SHIPPING } = require("../config");

const back = (req, res) => {
    res.redirect(req.get("Referrer") || "/");
};

const findProduct = (id) => {
    return mongoose.isValidObjectId(id)
        ? Product.findById(id)
        : null;
};

// Display cart
router.get("/", async (req, res, next) => {
    try {
        const cart = Array.isArray(req.session.cart)
            ? req.session.cart
            : [];

        const productIds = cart
            .filter((item) => item && mongoose.isValidObjectId(item.productId))
            .map((item) => item.productId);

        const products = await Product.find({
            _id: { $in: productIds }
        });

        const byId = new Map(
            products.map((product) => [product.id, product])
        );

        const items = [];
        const kept = [];

        for (const item of cart) {
            if (!item || !byId.has(item.productId)) {
                continue;
            }

            const product = byId.get(item.productId);
            const price = Number(product.price);
            const stock = Number(product.stock);

            // Do not calculate with invalid prices or stock
            if (
                !Number.isFinite(price) ||
                price < 0 ||
                !Number.isInteger(stock) ||
                stock < 1
            ) {
                continue;
            }

            // Keep only valid quantities within the allowed limit
            const limit = Math.min(Q, stock);
            const qty = Number(item.qty);

            if (!Number.isInteger(qty) || qty < 1) {
                continue;
            }

            const validQty = Math.min(qty, limit);

            kept.push({
                productId: product.id,
                qty: validQty
            });

            items.push({
                product,
                qty: validQty,
                lineTotal: price * validQty
            });
        }

        // Save the cleaned cart in the session
        req.session.cart = kept;

        if (kept.length !== cart.length) {
            req.flash(
                "error",
                "Invalid or unavailable cart items were removed or corrected."
            );
        }

        const subtotal = items.reduce(
            (sum, item) => sum + item.lineTotal,
            0
        );

        // Free shipping on orders of Rs. 3600 or more
        const shipping = subtotal >= T ? 0 : SHIPPING;
        const total = subtotal + shipping;
        const needed = Math.max(0, T - subtotal);

        res.locals.cartCount = kept.reduce(
            (sum, item) => sum + item.qty,
            0
        );

        res.render("cart", {
            title: "VELORA | Your Cart",
            items,
            subtotal,
            shipping,
            total,
            needed,
            maxQty: Q
        });
    } catch (err) {
        next(err);
    }
});

// Add product to cart
router.post("/add/:id", async (req, res, next) => {
    try {
        const product = await findProduct(req.params.id);

        const qty = req.body.qty === undefined || req.body.qty === ""
            ? 1
            : Number(req.body.qty);

        if (
            !product ||
            !Number.isInteger(Number(product.stock)) ||
            product.stock < 1 ||
            !Number.isFinite(Number(product.price)) ||
            Number(product.price) < 0
        ) {
            req.flash("error", "That product is not available.");
            return back(req, res);
        }

        if (!Number.isInteger(qty) || qty < 1) {
            req.flash("error", "Enter a quantity of 1 or more.");
            return back(req, res);
        }

        const cart = Array.isArray(req.session.cart)
            ? req.session.cart
            : [];

        const item = cart.find(
            (i) => i && i.productId === product.id
        );

        const currentQty = item && Number.isInteger(item.qty) && item.qty > 0
            ? item.qty
            : 0;

        const newQty = currentQty + qty;
        const limit = Math.min(Q, product.stock);

        if (newQty > limit) {
            req.flash(
                "error",
                `You can have at most ${limit} of ${product.name} in your cart.`
            );
            return back(req, res);
        }

        if (item) {
            item.qty = newQty;
        } else {
            cart.push({
                productId: product.id,
                qty
            });
        }

        req.session.cart = cart;

        req.flash("success", `${product.name} added to cart`);
        return back(req, res);
    } catch (err) {
        next(err);
    }
});

// Update product quantity
router.post("/update/:id", async (req, res, next) => {
    try {
        const cart = Array.isArray(req.session.cart)
            ? req.session.cart
            : [];

        const item = cart.find(
            (i) => i && i.productId === req.params.id
        );

        const qty = Number(req.body.qty);

        if (
            !item ||
            req.body.qty === "" ||
            !Number.isInteger(qty) ||
            qty < 1
        ) {
            req.flash(
                "error",
                "Enter a whole number greater than zero. Use Remove to delete an item."
            );
            return res.redirect("/cart");
        }

        const product = await findProduct(item.productId);

        if (
            !product ||
            !Number.isInteger(Number(product.stock)) ||
            product.stock < 1
        ) {
            req.flash("error", "This product is no longer available.");
            return res.redirect("/cart");
        }

        const limit = Math.min(Q, product.stock);

        if (qty > limit) {
            req.flash(
                "error",
                `You can have at most ${limit} of ${product.name} in your cart.`
            );
            return res.redirect("/cart");
        }

        item.qty = qty;
        req.session.cart = cart;

        req.flash("success", "Cart updated successfully.");
        return res.redirect("/cart");
    } catch (err) {
        next(err);
    }
});

// Remove one product
router.post("/remove/:id", (req, res) => {
    req.session.cart = (req.session.cart || []).filter(
        (item) => item.productId !== req.params.id
    );

    req.flash("success", "Item removed from cart.");
    res.redirect("/cart");
});

// Clear complete cart
router.post("/clear", (req, res) => {
    req.session.cart = [];
    req.flash("success", "Cart cleared.");
    res.redirect("/cart");
});

module.exports = router;
