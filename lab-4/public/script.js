const menu = document.getElementById("menu");
const note = document.getElementById("note");

// Add one row: name on the left, price on the right
function addRow(perfume) {
    const row = document.createElement("li");
    row.innerHTML = `
        <span>${perfume.name}</span>
        <strong>Rs. ${perfume.price.toLocaleString("en-US")}</strong>`;
    menu.appendChild(row);
}

fetch("/api/products")
    .then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.json();
    })
    .then((perfumes) => {
        perfumes.forEach(addRow);
        note.textContent = perfumes.length + " perfumes available";
    })
    .catch(() => {
        note.textContent = "Sorry, the list is not available right now.";
    });
