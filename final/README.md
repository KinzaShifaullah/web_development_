# VELORA: Lab Final
Name: Kinza Shifaullah
Roll number: FA24-BCS-136
Personal numbers: N = 36, P = 9, Q = 4, T = 3600
Base: my existing VELORA e-commerce layout and styling, retained for this Express/MongoDB version.

## Run
1. Start MongoDB.
2. Copy `.env.example` to `.env` and set `MONGO_URI`, `SESSION_SECRET` and `PORT` (optional).
3. `npm install`, `npm run seed`, `npm start`
4. Open http://localhost:3000

## Routes
- `GET /` home page with products from MongoDB
- `GET /products/:id` product page, or 404
- `GET /cart` cart page
- `POST /cart/add/:id` add to cart
- `POST /cart/update/:id` change quantity (0 or less removes)
- `POST /cart/remove/:id` remove one item
- `POST /cart/clear` empty the cart

## Files changed
- New: app.js, config.js, seed.js, models/Product.js, routes/products.js, routes/cart.js, middleware/requestLogger.js, middleware/locals.js, views/cart.ejs, views/error.ejs, .env.example, .gitignore, README.md
- Changed: package.json, views/index.ejs, views/product.ejs, views/partials/header.ejs, views/partials/footer.ejs, public/css/style.css
- Removed: server.js, views/layout.ejs, views/cart.html, views/not-found.ejs, public/js/script.js, public/products.json

## AI tools used
ChatGPT and Claude
