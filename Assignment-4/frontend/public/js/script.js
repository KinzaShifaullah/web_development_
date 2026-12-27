// VELORA — Assignment 3 (ES6+, Cart, Search/Sort & RegEx)
// Each user has a separate cart; visitors who are not logged in use the guest cart
const userId = localStorage.getItem("velora_user");
const CART_STORAGE_KEY = userId ? `velora_cart_items_${userId}` : "velora_cart_items";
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
            const response = await fetch("/api/products");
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

async function loadProductDetail() {
    const container = document.getElementById("product-detail-container");
    if (!container) return;
    const status = document.getElementById("product-status");
    try {
        const response = await fetch(`/api/products/${encodeURIComponent(location.pathname.split("/")[2])}`);
        if (response.status === 400 || response.status === 404) {
            status.textContent = "We could not find that fragrance.";
            return;
        }
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const product = await response.json();
        const image = container.querySelector(".detail-image img");
        image.src = `/images/${product.image}`;
        image.alt = `VELORA ${product.name} perfume bottle`;
        container.querySelector("h1").textContent = product.name;
        container.querySelector(".product-price").textContent = formatPrice(product.price);
        document.getElementById("product-text").innerHTML =
            product.description.map((p) => `<p>${escapeHTML(p)}</p>`).join("") +
            `<p><strong>Fragrance character:</strong> ${escapeHTML(product.character)}</p>`;
        Object.assign(container.querySelector(".detail-add-button").dataset,
            { id: product.id, name: product.name, price: product.price, image: product.image });
        document.title = `VELORA | ${product.name}`;
        status.hidden = true;
        container.hidden = false;
        initProductDetailPage();
    } catch (error) {
        console.error(error);
        status.textContent = "Could not load this product";
    }
}

function initProductDetailPage() {
    const addBtn = document.querySelector(".detail-add-button");
    if (!addBtn) return;
    const productId = Number(addBtn.dataset.id);
    const qtyInput = document.getElementById("quantity");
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
                    <p class="text-xs text-[#8A5566] mt-1">${formatPrice(item.price)} each</p>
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
        phone: /^(?:\+92|0)3\d{9}$/,
        address: /^[\p{L}\p{M}\p{N}\s,.\/#()'’&:;-]{10,150}$/u
    };
    const errorMessages = {
        phone: "Enter a Pakistani mobile number (e.g. 03001234567 or +92 300 1234567).",
        address: "Enter your street and city (10 to 150 characters, no unusual symbols)."
    };
    const fields = ["phone", "address"];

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

    const showMessage = (html) => {
        successBox.hidden = false;
        successBox.innerHTML = html;
    };
    const goToLogin = () => location.assign("/login?next=cart");

    checkoutForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (cart.length === 0) return showMessage("Your cart is empty.");
        if (!localStorage.getItem("velora_token")) return goToLogin();
        if (!fields.map(validateField).every(Boolean)) return;

        const submitButton = checkoutForm.querySelector("button[type=submit]");
        submitButton.disabled = true;
        try {
            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("velora_token")}`
                },
                body: JSON.stringify({
                    items: cart.map(({ id, quantity }) => ({ id, quantity })),
                    phone: document.getElementById("customer-phone").value,
                    address: document.getElementById("customer-address").value
                })
            });
            if (response.status === 401) {
                localStorage.removeItem("velora_token");
                localStorage.removeItem("velora_user");
                return goToLogin();
            }
            const data = await response.json();
            if (!response.ok) return showMessage(escapeHTML(data.error));

            cart = [];
            saveCart();
            document.getElementById("cart-layout").hidden = true;
            showMessage(`<strong>Order #${Number(data.orderId)} confirmed!</strong><br>
                Total: ${formatPrice(data.total)}<br>
                <strong>Demo only: no real delivery or payment.</strong>`);
        } catch (error) {
            console.error(error);
            showMessage("Could not place your order. Please try again.");
        } finally {
            submitButton.disabled = false;
        }
    });
}

// Adds the guest cart to this user's cart after login
function moveGuestCart(id) {
    const read = (key) => JSON.parse(localStorage.getItem(key) || "[]");
    const key = `velora_cart_items_${id}`;
    const items = read(key);
    read("velora_cart_items").forEach((guest) => {
        const same = items.find((item) => item.id === guest.id);
        if (same) same.quantity = Math.min(same.quantity + guest.quantity, 100);
        else items.push(guest);
    });
    localStorage.setItem(key, JSON.stringify(items));
    localStorage.removeItem("velora_cart_items");
}

function initAuth() {
    const link = document.getElementById("auth-link");
    if (link && localStorage.getItem("velora_token")) {
        link.textContent = "Logout";
        link.addEventListener("click", (event) => {
            event.preventDefault();
            localStorage.removeItem("velora_token");
            localStorage.removeItem("velora_user");
            location.assign("/");
        });
    }

    const form = document.getElementById("auth-form");
    if (!form) return;
    const message = document.getElementById("auth-message");
    const next = new URLSearchParams(location.search).get("next") === "cart" ? "/cart" : "/";
    if (next === "/cart") document.getElementById("auth-switch").href += "?next=cart";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        message.textContent = "";
        try {
            const response = await fetch(`/api/auth/${form.dataset.mode}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form)))
            });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error;
                return;
            }
            localStorage.setItem("velora_token", data.token);
            localStorage.setItem("velora_user", data.user.id);
            moveGuestCart(data.user.id);
            message.style.color = "green";
            message.textContent = form.dataset.mode === "login"
                ? `Login successful. Welcome, ${data.user.name}!`
                : `Account created. Welcome, ${data.user.name}!`;
            form.querySelector("button").disabled = true;
            setTimeout(() => location.assign(next), 1500);
        } catch {
            message.textContent = "Could not reach the server.";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    updateHeaderCartCount();
    initHomePage();
    loadProductDetail();
    initCartAndCheckout();
    initAuth();
});
