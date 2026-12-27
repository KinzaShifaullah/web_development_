const perfumes = ["Noir Ember", "Steel Oud", "Midnight Vetiver", "Royal Intense", "Ocean Noir",
    "Rose Elan", "Velvet Bloom", "Amber Veil", "Blush Etoile", "Lumiere"];

const search = document.getElementById("search");
const list = document.getElementById("list");
const count = document.getElementById("count");

// Keep the names that contain the typed text and show them
function showPerfumes() {
    const text = search.value.trim().toLowerCase();
    const matches = perfumes.filter((name) => name.toLowerCase().includes(text));

    list.innerHTML = "";
    matches.forEach((name) => {
        const item = document.createElement("li");
        item.textContent = name;
        list.appendChild(item);
    });

    count.textContent = matches.length === 0
        ? "No perfumes found."
        : `Showing ${matches.length} of ${perfumes.length}`;
}

search.addEventListener("input", showPerfumes);
showPerfumes();
