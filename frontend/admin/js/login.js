
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const errorElement = document.getElementById("loginError");
    const loginButton = document.getElementById("loginButton");

    if (!form || !usernameInput || !passwordInput || !loginButton) {
        console.error("Login form elements are missing. Check login.html IDs.");
        return;
    }

    if (!window.MAKAuth) {
        console.error("MAKAuth is unavailable. Check auth.js loading order.");

        if (errorElement) {
            errorElement.textContent =
                "Login initialization failed. Please refresh the page.";
        }
        return;
    }

    // Determine where to redirect after login.
    function getRedirectUrl() {
        const params = new URLSearchParams(window.location.search);
        const returnUrl = params.get("returnUrl");

        if (!returnUrl) {
            return "index.html";
        }

        try {
            const destination = new URL(returnUrl, window.location.origin);

            // Only allow destinations within this admin application.
            if (
                destination.origin === window.location.origin &&
                destination.pathname.startsWith("/admin/") &&
                !destination.pathname.endsWith("/login.html")
            ) {
                return destination.pathname +
                    destination.search +
                    destination.hash;
            }
        } catch (error) {
            console.warn("Invalid return URL. Using dashboard.");
        }

        return "index.html";
    }

    const redirectUrl = getRedirectUrl();

    // Check whether the user already has a valid token.
    const existingToken = MAKAuth.getToken();

    if (existingToken) {
        try {
            const tokenParts = existingToken.split(".");

            if (tokenParts.length !== 3) {
                throw new Error("Invalid JWT format");
            }

            const base64 = tokenParts[1]
                .replace(/-/g, "+")
                .replace(/_/g, "/");

            const paddedBase64 = base64.padEnd(
                Math.ceil(base64.length / 4) * 4,
                "="
            );

            const payload = JSON.parse(atob(paddedBase64));

            if (
                typeof payload.exp === "number" &&
                payload.exp > Math.floor(Date.now() / 1000) + 10
            ) {
                window.location.replace(redirectUrl);
                return;
            }

        } catch (error) {
            console.warn("Invalid or expired login token.");
        }

        MAKAuth.logout(false);
    }

    let isSubmitting = false;

    async function submitLogin(event) {

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        if (errorElement) {
            errorElement.textContent = "";
        }

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (!username || !password) {
            if (errorElement) {
                errorElement.textContent =
                    "Please enter your username and password.";
            }

            if (!username) {
                usernameInput.focus();
            } else {
                passwordInput.focus();
            }

            return;
        }

        isSubmitting = true;

        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";

        try {

            await MAKAuth.login(username, password);

            // Return to the originally requested admin page.
            window.location.replace(redirectUrl);

        } catch (error) {

            console.error("Login failed:", error);

            if (errorElement) {
                errorElement.textContent =
                    error.message || "Invalid username or password.";
            }

            passwordInput.value = "";
            passwordInput.focus();

        } finally {

            isSubmitting = false;
            loginButton.disabled = false;
            loginButton.textContent = "Sign in";

        }
    }

    form.addEventListener("submit", submitLogin);

    // Explicit Enter-key support.
    [usernameInput, passwordInput].forEach((input) => {

        input.addEventListener("keydown", (event) => {

            if (event.key === "Enter" && !event.isComposing) {

                event.preventDefault();

                if (typeof form.requestSubmit === "function") {
                    form.requestSubmit(loginButton);
                } else {
                    form.dispatchEvent(
                        new Event("submit", {
                            bubbles: true,
                            cancelable: true
                        })
                    );
                }
            }
        });
    });

});
