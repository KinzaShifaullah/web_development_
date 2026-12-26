# VELORA — Assignment 3 (v2)

## Features & Security Fixes
- Express + express-ejs-layouts + EJS partials (header.ejs, footer.ejs)
- Dynamic product routes (/product/:id and /products/:id) with strict integer ID validation
- Clean 404 Not Found handling (views/not-found.ejs)
- Empty-cart guard: checkout blocks confirmation when cart is empty, and shipping is Rs. 0
- XSS protection (escapeHTML()) on all dynamically rendered cart items and order confirmation text
- Client-side RegEx validation for Name, Email (with typo domain detection), Phone, and Address
- app.disable("x-powered-by") enabled in server.js

- Home page loads products with fetch("/products.json"), with loading and error messages
- Cart page is available at /cart and /cart.html

## How to Run
1. Open a terminal in the project folder.
2. Run:
   npm install
   npm start
3. Open http://localhost:3000.
