require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const requestLogger = require("./middleware/requestLogger");
const locals = require("./middleware/locals");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.MONGO_URI || !process.env.SESSION_SECRET) {
    console.error("Startup failed: set MONGO_URI and SESSION_SECRET in your .env file.");
    process.exit(1);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware (the order matters)
app.use(requestLogger);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false })); // reads form data into req.body
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 1000 }
}));
app.use(flash());
app.use(locals);

// Routes
app.use("/", require("./routes/products"));
app.use("/cart", require("./routes/cart"));

// 404 for unknown URLs
app.use((req, res) => {
    res.status(404).render("error", { title: "Page Not Found", code: 404, message: "The requested page is not available." });
});

// Error handler (4 parameters), registered last
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render("error", { title: "Something Went Wrong", code: 500, message: "Please try again later." });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error("Could not connect to MongoDB. Check MONGO_URI in .env.", err.message);
        process.exit(1);
    });
