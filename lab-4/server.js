const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
    { id: 1, name: "Noir Ember", price: 3490 },
    { id: 2, name: "Steel Oud", price: 4250 },
    { id: 3, name: "Midnight Vetiver", price: 3950 },
    { id: 4, name: "Royal Intense", price: 4750 },
    { id: 5, name: "Ocean Noir", price: 3850 }
];

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => {
    res.status(200).json(products);
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
