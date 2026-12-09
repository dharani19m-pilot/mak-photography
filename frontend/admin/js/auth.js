(() => {
    "use strict";

    const API_BASE_URL = "https://mak-photography-backend.onrender.com/api";
    const TOKEN_KEY = "mak_admin_access_token";

    function getToken() {
        return sessionStorage.getItem(TOKEN_KEY);
    }

    function clearToken() {
        sessionStorage.removeItem(TOKEN_KEY);
    }

    function tokenIsExpired(token) {
        try {
            const payloadPart = token.split(".")[1];
            if (!payloadPart) return true;

            const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(atob(base64));
            if (typeof payload.exp !== "number") return true;

            // Small clock-skew allowance.
            return payload.exp <= Math.floor(Date.now() / 1000) + 10;
        } catch {
            return true;
        }
    }

    function logout(redirect = true) {
        clearToken();
        if (redirect) {
            window.location.replace("login.html");
        }
    }

    function requireAuth() {
        const token = getToken();
    
        if (!token) {
            const currentPage =
                window.location.pathname +
                window.location.search +
                window.location.hash;
    
            const loginUrl = new URL("login.html", window.location.href);
            loginUrl.searchParams.set("returnUrl", currentPage);
    
            window.location.replace(loginUrl.toString());
            return false;
        }
    
        return true;
    }

    async function login(username, password) {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            // Do not reveal whether the username or password was incorrect.
            if (response.status === 401 || response.status === 403) {
                throw new Error("Incorrect username or password.");
            }
            throw new Error(`Unable to sign in (HTTP ${response.status}). Please try again.`);
        }

        const result = await response.json();

        if (!result.accessToken || result.tokenType !== "Bearer") {
            throw new Error("The server returned an invalid login response.");
        }

        sessionStorage.setItem(TOKEN_KEY, result.accessToken);
        return result;
    }

    async function fetchWithAuth(url, options = {}) {
        const token = getToken();

        if (!token || tokenIsExpired(token)) {
            logout();
            throw new Error("Your session has expired. Please sign in again.");
        }

        const headers = new Headers(options.headers || {});
        headers.set("Authorization", `Bearer ${token}`);

        const response = await fetch(url, {
            ...options,
            headers
        });

        if (response.status === 401) {
            logout();
            throw new Error("Your session has expired. Please sign in again.");
        }

        if (response.status === 403) {
            throw new Error("You do not have permission to perform this action.");
        }

        return response;
    }

    window.MAKAuth = {
        API_BASE_URL,
        getToken,
        login,
        logout,
        requireAuth,
        fetchWithAuth
    };
})();
