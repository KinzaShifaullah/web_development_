require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const { P } = require("./config");

const rows = [
    ["Noir Ember", 3490, "men", "01_noir_ember.jpg", "A warm evening scent of amber, smoke and dark woods."],
    ["Steel Oud", 4250, "men", "02_steel_oud.jpg", "A bold oud with spice and a clean modern finish."],
    ["Midnight Vetiver", 3850, "men", "03_midnight_vetiver.jpg", "Earthy vetiver with fresh citrus and cedar."],
    ["Rose Elan", 3790, "women", "06_rose_elan.jpg", "Soft rose petals with a touch of musk."],
    ["Velvet Bloom", 4190, "women", "07_velvet_bloom.jpg", "A rich floral blend with a creamy vanilla base."],
    ["Blush Etoile", 3990, "women", "09_blush_etoile.jpg", "A light, sweet scent of pear, peony and white musk."],
    ["Ocean Noir", 3690, "unisex", "05_ocean_noir.jpg", "Cool sea notes over deep driftwood."],
    ["Amber Veil", 4590, "unisex", "08_amber_veil.jpg", "Smooth amber wrapped in soft spices."],
    ["Santal Air", 4290, "unisex", "18_santal_air.jpg", "Airy sandalwood with a calm, clean trail."]
];

async function seed() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing. Add it to your .env file.");
        }
        await mongoose.connect(process.env.MONGO_URI);
        await Product.deleteMany({}); // safe to run again: no duplicates
        const products = rows.slice(0, P).map(([name, price, category, image, description]) =>
            ({ name, price, category, image, description }));
        await Product.insertMany(products);
        console.log(`Seeded ${products.length} products`);
    } catch (err) {
        console.error("Seeding failed:", err.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
}

seed();
