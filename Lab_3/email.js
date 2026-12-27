const email = document.getElementById("email");
const message = document.getElementById("message");

// text @ text . text, with no spaces
const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

email.addEventListener("input", () => {
    const value = email.value.trim();

    if (value === "") {
        message.textContent = "";
        email.className = "";
        return;
    }

    const isValid = pattern.test(value);
    message.textContent = isValid ? "✓ Valid email" : "✗ Enter a valid email";
    message.className = isValid ? "valid" : "invalid";
    email.className = isValid ? "valid" : "invalid";
});
