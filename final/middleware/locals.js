// Gives every view the cart badge number and the flash messages
module.exports = (req, res, next) => {
    const cart = req.session.cart || [];
    res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
    // Read (and so remove) messages only when a page is shown
    res.locals.flash = req.method === "GET"
        ? { success: req.flash("success"), error: req.flash("error") }
        : { success: [], error: [] };
    next();
};
