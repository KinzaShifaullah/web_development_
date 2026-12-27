const jwt = require("jsonwebtoken");

// Custom middleware: allows the request only with a valid token
module.exports = (req, res, next) => {
    const [type, token] = (req.headers.authorization || "").split(" ");
    if (type !== "Bearer" || !token) return res.status(401).json({ error: "Please log in first." });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ error: "Your session has expired. Please log in again." });
    }
};
