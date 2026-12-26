// VELORA — Assignment 3 (ES6+, Cart, Search/Sort & RegEx)
const CART_STORAGE_KEY = "velora_cart_items";
const SHIPPING_FEE = 250;
const FREE_SHIPPING_THRESHOLD = 10000;

let cart = loadCartFromStorage();
let ascending = true;

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString("en-US")}`;

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (char) => {
        const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
        return entities[char] || char;
    });
}

function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (item) =>
                item &&
                Number.isInteger(Number(item.id)) &&
                Number(item.price) > 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
        );
    } catch {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateHeaderCartCount();
}

function getTotalCartQuantity() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartTotals() {
    const subtotal = getCartSubtotal();
    // Shipping is Rs. 0 when cart is empty OR subtotal > Rs. 10,000
    const shipping = subtotal === 0 || subtotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { subtotal, shipping, grandTotal: subtotal + shipping };
}

function updateHeaderCartCount() {
    const totalItems = getTotalCartQuantity();
    document.querySelectorAll(".cart-count").forEach((b) => { b.textContent = totalItems; });
    document.querySelectorAll(".cart-link").forEach((l) => {
        l.setAttribute("aria-label", `Shopping cart, ${totalItems} items`);
    });
}

function addToCart(product, quantity = 1) {
    const qtyToAdd = Number(quantity);
    if (!Number.isInteger(qtyToAdd) || qtyToAdd < 1) {
        alert("Please enter a valid quantity (1 or more).");
        return;
    }
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
        cart = cart.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + qtyToAdd } : item
        );
    } else {
        cart = [...cart, { id: Number(product.id), name: String(product.name), price: Number(product.price), image: String(product.image), quantity: qtyToAdd }];
    }
    saveCart();
}

function changeCartQuantity(productId, delta) {
    cart = cart
        .map((item) => item.id === productId ? { ...item, quantity: item.quantity + delta } : item)
        .filter((item) => item.quantity > 0);
    saveCart();
    renderCartPage();
}

function removeCartItem(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCartPage();
}

function flashButtonFeedback(button) {
    button.textContent = "Added!";
    button.classList.add("is-added");
    setTimeout(() => { button.textContent = "Add to Cart"; button.classList.remove("is-added"); }, 900);
}

function productCardHTML(product) {
    return `
        <article class="product-card" data-price="${Number(product.price)}">
            <a href="/product/${Number(product.id)}" class="product-image-link">
                <img src="/images/${escapeHTML(product.image)}" alt="VELORA ${escapeHTML(product.name)} perfume">
            </a>
            <h4>${escapeHTML(product.name)}</h4>
            <p>${formatPrice(product.price)}</p>
            <button type="button" class="product-action"
                    data-id="${Number(product.id)}"
                    data-name="${escapeHTML(product.name)}"
                    data-price="${Number(product.price)}"
                    data-image="${escapeHTML(product.image)}">Add to Cart</button>
        </article>`;
}

function initHomePage() {
    const searchInput = document.getElementById("product-search");
    const sortButton = document.getElementById("sort-price");
    const noProductsMessage = document.getElementById("no-products");
    const statusMessage = document.getElementById("products-status");
    const collectionSections = document.querySelectorAll(".collection-section");
    if (!searchInput || !sortButton) return;

    let productsLoaded = false;
    let sortOrder = null; // null until the sort button is used

    const applySearch = () => {
        if (!productsLoaded) return;
        const searchValue = searchInput.value.toLowerCase().trim();
        let totalVisible = 0;
        collectionSections.forEach((section) => {
            let visibleInSection = 0;
            section.querySelectorAll(".product-card").forEach((card) => {
                const isVisible = card.querySelector("h4").textContent.toLowerCase().includes(searchValue);
                card.style.display = isVisible ? "" : "none";
                if (isVisible) visibleInSection++;
            });
            section.style.display = visibleInSection > 0 ? "" : "none";
            totalVisible += visibleInSection;
        });
        noProductsMessage.hidden = totalVisible !== 0;
    };

    const applySort = () => {
        if (!sortOrder) return;
        document.querySelectorAll(".product-grid").forEach((grid) => {
            const cards = Array.from(grid.querySelectorAll(".product-card"));
            cards.sort((a, b) => sortOrder === "asc"
                ? Number(a.dataset.price) - Number(b.dataset.price)
                : Number(b.dataset.price) - Number(a.dataset.price));
            cards.forEach((card) => grid.appendChild(card));
        });
    };

    async function loadProducts() {
        statusMessage.textContent = "Loading...";
        statusMessage.hidden = false;
        try {
            const response = await fetch("/products.json");
            if (!response.ok) throw new Error(`Request failed: ${response.status}`);
            const products = await response.json();
            ["men", "women", "unisex"].forEach((category) => {
                document.getElementById(`${category}-grid`).innerHTML = products
                    .filter((product) => product.category === category)
                    .map(productCardHTML)
                    .join("");
            });
            productsLoaded = true;
            statusMessage.hidden = true;
            applySort();
            applySearch();
            // The page grew after loading, so jump to the requested section again
            if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
        } catch (error) {
            console.error(error);
            statusMessage.textContent = "Could not load products";
        }
    }

    document.addEventListener("click", (event) => {
        const button = event.target.closest(".product-action");
        if (!button) return;
        addToCart({ id: Number(button.dataset.id), name: button.dataset.name, price: Number(button.dataset.price), image: button.dataset.image }, 1);
        flashButtonFeedback(button);
    });

    searchInput.addEventListener("input", applySearch);

    sortButton.addEventListener("click", () => {
        sortOrder = ascending ? "asc" : "desc";
        applySort();
        ascending = !ascending;
        sortButton.textContent = ascending ? "Sort by Price: Low to High" : "Sort by Price: High to Low";
    });

    loadProducts();
}

function initProductDetailPage() {
    const addBtn = document.querySelector(".detail-add-button");
    if (!addBtn) return;
    const productId = Number(addBtn.dataset.id);
    const qtyInput = document.getElementById(`quantity-${productId}`);
    addBtn.addEventListener("click", () => {
        const qty = Number(qtyInput.value);
        if (!Number.isInteger(qty) || qty < 1) {
            alert("Please enter a valid quantity (1 or more).");
            qtyInput.value = 1;
            return;
        }
        addToCart({ id: productId, name: addBtn.dataset.name, price: Number(addBtn.dataset.price), image: addBtn.dataset.image }, qty);
        flashButtonFeedback(addBtn);
    });
}

function renderCartPage() {
    const cartLayout = document.getElementById("cart-layout");
    const emptyBox = document.getElementById("empty-cart-box");
    const itemsContainer = document.getElementById("cart-items-container");
    const summaryLabel = document.getElementById("cart-items-summary");
    const summaryCount = document.getElementById("summary-count");
    const summarySubtotal = document.getElementById("summary-subtotal");
    const summaryShipping = document.getElementById("summary-shipping");
    const summaryTotal = document.getElementById("summary-total");
    if (!cartLayout || !itemsContainer) return;

    const totalQty = getTotalCartQuantity();
    const { subtotal, shipping, grandTotal } = getCartTotals();

    if (cart.length === 0) {
        cartLayout.hidden = true;
        emptyBox.hidden = false;
        summaryLabel.textContent = "0 items";
        summaryCount.textContent = "0";
        summarySubtotal.textContent = "Rs. 0";
        summaryShipping.textContent = "Rs. 0";
        summaryTotal.textContent = "Rs. 0";
        itemsContainer.innerHTML = "";
        return;
    }

    cartLayout.hidden = false;
    emptyBox.hidden = true;
    summaryLabel.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"}`;
    summaryCount.textContent = totalQty;
    summarySubtotal.textContent = formatPrice(subtotal);
    summaryShipping.textContent = shipping === 0 ? "Free" : formatPrice(shipping);
    summaryTotal.textContent = formatPrice(grandTotal);

    itemsContainer.innerHTML = cart.map((item) => `
        <div class="cart-item-row" data-id="${item.id}">
            <div class="flex items-center gap-4 min-w-0">
                <img src="/images/${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" class="cart-item-thumb">
                <div class="min-w-0">
                    <h3 class="text-base font-semibold truncate">${escapeHTML(item.name)}</h3>
                    <p class="text-xs text-[#806A50] mt-1">${formatPrice(item.price)} each</p>
                    <button type="button" class="remove-item-btn mt-1" data-action="remove" data-id="${item.id}">Remove</button>
                </div>
            </div>
            <div class="flex items-center gap-4">
                <div class="qty-controls" aria-label="Quantity controls for ${escapeHTML(item.name)}">
                    <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">&minus;</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
                </div>
                <p class="text-sm font-semibold w-24 text-right">${formatPrice(item.price * item.quantity)}</p>
            </div>
        </div>
    `).join("");
}

function initCartAndCheckout() {
    const itemsContainer = document.getElementById("cart-items-container");
    const checkoutForm = document.getElementById("checkout-form");
    const successBox = document.getElementById("order-success");
    if (!itemsContainer || !checkoutForm) return;

    renderCartPage();

    itemsContainer.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const productId = Number(button.dataset.id);
        if (button.dataset.action === "increase") changeCartQuantity(productId, 1);
        if (button.dataset.action === "decrease") changeCartQuantity(productId, -1);
        if (button.dataset.action === "remove") removeCartItem(productId);
    });

    const patterns = {
        name: /^\p{L}[\p{L}\p{M}\s'’.-]{2,49}$/u,
        email: /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/,
        phone: /^(?:\+92|0)3\d{9}$/,
        address: /^[\p{L}\p{M}\p{N}\s,.\/#()'’&:;-]{10,150}$/u
    };
    const typoDomains = ["gamil.com", "gnail.com", "yaho.com", "hotmal.com", "outlok.com"];
    const errorMessages = {
        name: "Enter a valid full name (at least 3 letters, no numbers).",
        email: "Enter a valid email address (e.g. name@gmail.com).",
        phone: "Enter a Pakistani mobile number (e.g. 03001234567 or +92 300 1234567).",
        address: "Enter your street and city (10 to 150 characters, no unusual symbols)."
    };
    const fields = ["name", "email", "phone", "address"];

    function validateField(fieldName) {
        const input = document.getElementById(`customer-${fieldName}`);
        const errorEl = document.getElementById(`error-${fieldName}`);
        const value = input.value.trim();
        const testValue = fieldName === "phone" ? value.replace(/[\s-]/g, "") : value;
        if (!patterns[fieldName].test(testValue)) {
            input.classList.add("input-invalid");
            errorEl.textContent = errorMessages[fieldName];
            return false;
        }
        if (fieldName === "email") {
            const domain = value.split("@")[1].toLowerCase();
            if (typoDomains.includes(domain)) {
                input.classList.add("input-invalid");
                errorEl.textContent = `"${domain}" looks like a spelling mistake. Please check your email domain.`;
                return false;
            }
        }
        input.classList.remove("input-invalid");
        errorEl.textContent = "";
        return true;
    }

    fields.forEach((fieldName) => {
        const input = document.getElementById(`customer-${fieldName}`);
        input.addEventListener("input", () => {
            if (input.classList.contains("input-invalid")) validateField(fieldName);
        });
    });

    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();

        // Guard: Block empty cart orders
        if (cart.length === 0) {
            successBox.hidden = false;
            successBox.innerHTML = `<strong>Your cart is empty!</strong><br>Please add at least one fragrance before placing an order.`;
            return;
        }

        const results = fields.map((field) => validateField(field));
        if (!results.every(Boolean)) return;

        const customerName = escapeHTML(document.getElementById("customer-name").value.trim());
        const customerEmail = escapeHTML(document.getElementById("customer-email").value.trim());
        const customerAddress = escapeHTML(document.getElementById("customer-address").value.trim());
        const { grandTotal } = getCartTotals();
        const totalPaid = formatPrice(grandTotal);
        const itemCount = getTotalCartQuantity();

        cart = [];
        saveCart();
        checkoutForm.reset();

        successBox.hidden = false;
        successBox.innerHTML = `
            <strong>Order Confirmed! Thank you, ${customerName}.</strong><br>
            Your order for ${itemCount} ${itemCount === 1 ? "fragrance" : "fragrances"} (${totalPaid}) has been placed.<br>
            <span class="text-xs block mt-1">Delivery Address: ${customerAddress} | Contact: ${customerEmail}</span>
        `;


        // Show only the confirmation message
        document.getElementById("cart-layout").hidden = true;
        successBox.scrollIntoView({ block: "center" });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    updateHeaderCartCount();
    initHomePage();
    initProductDetailPage();
    initCartAndCheckout();
});
