const price = 3490;
let quantity = 1;

const minus = document.getElementById("minus");
const plus = document.getElementById("plus");

// Show the latest quantity and total on the page
function update() {
    document.getElementById("quantity").textContent = quantity;
    document.getElementById("total").textContent = `Total: Rs. ${(price * quantity).toLocaleString("en-US")}`;
    minus.disabled = quantity === 1; // cannot go below 1
}

plus.addEventListener("click", () => {
    quantity++;
    update();
});

minus.addEventListener("click", () => {
    if (quantity > 1) quantity--;
    update();
});

update();
