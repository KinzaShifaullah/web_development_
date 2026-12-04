// All product data lives here, so server.js and the views never repeat it.
// id matches the number in the image file name (01_noir_ember.jpg -> id 1).
const products = [
  {
    id: 1, name: "Noir Ember", price: 3490, category: "men", image: "01_noir_ember.jpg",
    summary: "A captivating blend of smoky woods and warm amber. Deep, elegant notes create a mysterious character, leaving a refined and unforgettable impression.",
    details: "Discover a fragrance inspired by confidence, sophistication and timeless elegance. Noir Ember brings together warm amber and smoky woody notes for a distinctive fragrance experience.",
  },
  {
    id: 2, name: "Steel Oud", price: 4250, category: "men", image: "02_steel_oud.jpg",
    summary: "A bold fragrance built around rich oud and cool, metallic freshness. Strong yet refined, it leaves a confident trail.",
    details: "Steel Oud pairs deep oud with crisp, clean accents. It is made for people who want a strong presence without losing elegance.",
  },
  {
    id: 3, name: "Midnight Vetiver", price: 3850, category: "men", image: "03_midnight_vetiver.jpg",
    summary: "Earthy vetiver softened with a hint of night-air freshness. Calm, grounded and quietly sophisticated.",
    details: "Midnight Vetiver is a smooth, woody fragrance for evenings and special moments. Its dry earthy base lasts well into the night.",
  },
  {
    id: 4, name: "Royal Intense", price: 5290, category: "men", image: "04_royal_intense.jpg",
    summary: "A rich and powerful fragrance with deep spice and warm woods. Made to be noticed and remembered.",
    details: "Royal Intense is our most powerful men's fragrance. It combines warm spice with a long-lasting woody base for a regal finish.",
  },
  {
    id: 5, name: "Ocean Noir", price: 3690, category: "unisex", image: "05_ocean_noir.jpg",
    summary: "Cool sea freshness meets dark, smooth woods. A modern fragrance that suits everyone.",
    details: "Ocean Noir balances fresh marine notes with a deep, mysterious base. Light enough for the day, rich enough for the night.",
  },
  {
    id: 6, name: "Rose Élan", price: 3790, category: "women", image: "06_rose_elan.jpg",
    summary: "Fresh petals of rose wrapped in a soft, graceful glow. Romantic, light and effortlessly elegant.",
    details: "Rose Élan celebrates the classic rose in a modern way. Soft floral notes settle into a gentle, lasting finish.",
  },
  {
    id: 7, name: "Velvet Bloom", price: 4190, category: "women", image: "07_velvet_bloom.jpg",
    summary: "A smooth, creamy floral with a velvety warmth. Feminine and comforting from the first spray.",
    details: "Velvet Bloom blends soft flowers with a warm, rounded base. It is a gentle fragrance with a rich character.",
  },
  {
    id: 8, name: "Amber Veil", price: 4590, category: "unisex", image: "08_amber_veil.jpg",
    summary: "Glowing amber draped in soft, sweet warmth. Cozy, mysterious and suitable for anyone.",
    details: "Amber Veil wraps you in a warm, golden scent. Its smooth base lingers softly and feels close to the skin.",
  },
  {
    id: 9, name: "Blush Étoile", price: 3550, category: "women", image: "09_blush_etoile.jpg",
    summary: "A delicate, rosy fragrance with a touch of sparkle. Light, charming and full of quiet joy.",
    details: "Blush Étoile is a gentle floral with a bright, airy opening. It is an easy everyday scent with a soft, romantic mood.",
  },
  {
    id: 10, name: "Lumière", price: 4890, category: "women", image: "10_lumiere.jpg",
    summary: "A radiant, luminous fragrance with bright florals and warm, glowing depth. Elegant from morning to evening.",
    details: "Lumière is built around light. Bright floral notes open into a warm base that feels polished and luxurious.",
  },
];

module.exports = products;
