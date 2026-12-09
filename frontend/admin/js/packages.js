
(() => {
    "use strict";

    const API = "https://mak-photography-backend.onrender.com/api";
    const $ = (selector) => document.querySelector(selector);

    const state = {
        packages: [],
        addons: [],
        settings: null
    };

    const escapeHtml = (value = "") =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    async function api(path, options = {}) {
        const response = await MAKAuth.fetchWithAuth(`${API}${path}`, {
            ...options,
            headers: {
                ...(options.headers || {}),
                ...(options.body instanceof FormData
                    ? {}
                    : { "Content-Type": "application/json" })
            }
        });

        if (!response.ok) {
            let message = `Request failed (${response.status})`;
            try {
                const body = await response.json();
                message = body.message || body.error || message;
            } catch (_) {
                // Keep the HTTP status message.
            }
            throw new Error(message);
        }

        if (response.status === 204) return null;
        return response.json();
    }

    function showMessage(message, isError = false) {
        const element = $("#pageMessage");
        element.textContent = message;
        element.className = `package-message ${isError ? "error" : "success"}`;
        element.hidden = false;

        window.clearTimeout(showMessage.timer);
        showMessage.timer = window.setTimeout(() => {
            element.hidden = true;
        }, 4500);
    }

    function money(amount, currency = "INR") {
        try {
            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency,
                maximumFractionDigits: 0
            }).format(Number(amount || 0));
        } catch (_) {
            return `${currency} ${Number(amount || 0).toLocaleString("en-IN")}`;
        }
    }

    async function loadPackages() {
        $("#packagesLoading").hidden = false;
        try {
            state.packages = await api("/admin/packages");
            renderPackages();
            renderDefaultPackageOptions();
        } finally {
            $("#packagesLoading").hidden = true;
        }
    }

    function renderPackages() {
        const container = $("#packagesList");

        if (!state.packages.length) {
            container.innerHTML = '<p class="package-empty">No packages created yet.</p>';
            return;
        }

        container.innerHTML = state.packages.map((item) => `
            <article class="managed-package-card">
                <div class="managed-package-top">
                    <div>
                        <p class="package-card-label">${escapeHtml(item.label || item.category || "PACKAGE")}</p>
                        <h3>${escapeHtml(item.name)}</h3>
                        <p class="package-card-description">${escapeHtml(item.description || "")}</p>
                    </div>
                    <div class="managed-package-price">
                        ${money(item.price, item.currency)}
                    </div>
                </div>

                <div class="managed-package-badges">
                    <span class="status-pill ${item.published ? "published" : "draft"}">
                        ${item.published ? "Published" : "Draft"}
                    </span>
                    ${item.featured ? '<span class="status-pill featured">Featured</span>' : ""}
                    <span class="status-pill neutral">Order ${item.displayOrder}</span>
                </div>

                <ul class="managed-inclusions">
                    ${(item.inclusions || []).map((inclusion) =>
                        `<li>${escapeHtml(inclusion)}</li>`
                    ).join("")}
                </ul>

                <div class="managed-card-actions">
                    <button type="button" data-action="edit-package" data-id="${item.id}">Edit</button>
                    <button type="button" class="secondary-button"
                        data-action="toggle-package" data-id="${item.id}">
                        ${item.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" class="danger-button"
                        data-action="delete-package" data-id="${item.id}">Delete</button>
                </div>
            </article>
        `).join("");
    }

    function renderDefaultPackageOptions() {
        const select = $("#defaultPackageSelect");
        const selected = state.settings?.defaultPackageId;

        select.innerHTML = '<option value="">No default package</option>' +
            state.packages.map((item) => `
                <option value="${item.id}">
                    ${escapeHtml(item.name)}
                </option>
            `).join("");

        select.value = selected == null ? "" : String(selected);
    }

    function addInclusionRow(value = "") {
        const row = document.createElement("div");
        row.className = "inclusion-row";
        row.innerHTML = `
            <input type="text" maxlength="255" class="inclusion-input"
                   placeholder="Enter package inclusion" required>
            <button type="button" class="move-inclusion-up" title="Move up">↑</button>
            <button type="button" class="move-inclusion-down" title="Move down">↓</button>
            <button type="button" class="remove-inclusion danger-button" title="Remove">×</button>
        `;
        row.querySelector("input").value = value;
        $("#inclusionsList").appendChild(row);
    }

    function openPackageEditor(item = null) {
        const form = $("#packageForm");
        form.reset();
        $("#inclusionsList").innerHTML = "";
        $("#packageModalTitle").textContent = item ? "Edit package" : "Add package";

        form.elements.id.value = item?.id || "";
        form.elements.name.value = item?.name || "";
        form.elements.slug.value = item?.slug || "";
        form.elements.label.value = item?.label || "";
        form.elements.category.value = item?.category || "";
        form.elements.price.value = item?.price ?? "";
        form.elements.currency.value = item?.currency || "INR";
        form.elements.ctaText.value = item?.ctaText || "Enquire Now";
        form.elements.displayOrder.value = item?.displayOrder ?? state.packages.length + 1;
        form.elements.description.value = item?.description || "";
        form.elements.featured.checked = Boolean(item?.featured);
        form.elements.published.checked = Boolean(item?.published);

        (item?.inclusions || []).forEach(addInclusionRow);
        if (!item) addInclusionRow();

        $("#packageModal").hidden = false;
    }

    function openAddonEditor(item = null) {
        const form = $("#addonForm");
        form.reset();
        $("#addonModalTitle").textContent = item ? "Edit service" : "Add service";

        form.elements.id.value = item?.id || "";
        form.elements.name.value = item?.name || "";
        form.elements.description.value = item?.description || "";
        form.elements.category.value = item?.category || "";
        form.elements.price.value = item?.price ?? "";
        form.elements.currency.value = item?.currency || "INR";
        form.elements.displayOrder.value = item?.displayOrder ?? state.addons.length + 1;
        form.elements.published.checked = Boolean(item?.published);

        $("#addonModal").hidden = false;
    }

    async function savePackage(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const id = form.elements.id.value;
        const inclusions = [...$("#inclusionsList").querySelectorAll(".inclusion-input")]
            .map((input) => input.value.trim())
            .filter(Boolean);

        if (!inclusions.length) {
            showMessage("Add at least one package inclusion.", true);
            return;
        }

        const payload = {
            name: form.elements.name.value.trim(),
            slug: form.elements.slug.value.trim(),
            label: form.elements.label.value.trim() || null,
            description: form.elements.description.value.trim() || null,
            category: form.elements.category.value.trim() || null,
            price: Number(form.elements.price.value),
            currency: form.elements.currency.value.trim().toUpperCase(),
            ctaText: form.elements.ctaText.value.trim(),
            featured: form.elements.featured.checked,
            published: form.elements.published.checked,
            displayOrder: Number(form.elements.displayOrder.value),
            inclusions
        };

        try {
            await api(id ? `/admin/packages/${id}` : "/admin/packages", {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(payload)
            });
            $("#packageModal").hidden = true;
            await loadPackages();
            showMessage(id ? "Package updated." : "Package created.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function saveAddon(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const id = form.elements.id.value;

        const payload = {
            name: form.elements.name.value.trim(),
            description: form.elements.description.value.trim() || null,
            category: form.elements.category.value.trim() || null,
            price: Number(form.elements.price.value),
            currency: form.elements.currency.value.trim().toUpperCase(),
            published: form.elements.published.checked,
            displayOrder: Number(form.elements.displayOrder.value)
        };

        try {
            await api(id ? `/admin/package-addons/${id}` : "/admin/package-addons", {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(payload)
            });
            $("#addonModal").hidden = true;
            await loadAddons();
            showMessage(id ? "Additional service updated." : "Additional service created.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function loadAddons() {
        $("#addonsLoading").hidden = false;
        try {
            state.addons = await api("/admin/package-addons");
            renderAddons();
        } finally {
            $("#addonsLoading").hidden = true;
        }
    }

    function renderAddons() {
        const container = $("#addonsList");

        if (!state.addons.length) {
            container.innerHTML = '<p class="package-empty">No additional services created yet.</p>';
            return;
        }

        container.innerHTML = state.addons.map((item) => `
            <article class="managed-addon-card">
                <div>
                    <h3>${escapeHtml(item.name)}</h3>
                    <p>${escapeHtml(item.description || item.category || "")}</p>
                </div>
                <strong>${money(item.price, item.currency)}</strong>
                <span class="status-pill ${item.published ? "published" : "draft"}">
                    ${item.published ? "Published" : "Draft"}
                </span>
                <div class="managed-card-actions">
                    <button type="button" data-action="edit-addon" data-id="${item.id}">Edit</button>
                    <button type="button" class="secondary-button"
                        data-action="toggle-addon" data-id="${item.id}">
                        ${item.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" class="danger-button"
                        data-action="delete-addon" data-id="${item.id}">Delete</button>
                </div>
            </article>
        `).join("");
    }

    async function loadSettings() {
        state.settings = await api("/admin/pricing-settings");
        const form = $("#settingsForm");
        const settings = state.settings;

        for (const [key, value] of Object.entries(settings)) {
            const field = form.elements.namedItem(key);
            if (!field) continue;

            if (field.type === "checkbox") {
                field.checked = Boolean(value);
            } else {
                field.value = value ?? "";
            }
        }

        renderDefaultPackageOptions();
    }

    async function saveSettings(event) {
        event.preventDefault();
        const form = event.currentTarget;

        const payload = {
            currency: form.elements.currency.value.trim().toUpperCase(),
            extraEventCharge: Number(form.elements.extraEventCharge.value),
            minEventCount: Number(form.elements.minEventCount.value),
            maxEventCount: Number(form.elements.maxEventCount.value),
            defaultEventCount: Number(form.elements.defaultEventCount.value),
            defaultPackageId: form.elements.defaultPackageId.value
                ? Number(form.elements.defaultPackageId.value) : null,
            sectionVisible: form.elements.sectionVisible.checked,
            sectionHeading: form.elements.sectionHeading.value.trim(),
            sectionSubtitle: form.elements.sectionSubtitle.value.trim() || null,
            showPrices: form.elements.showPrices.checked,
            showFeaturedBadge: form.elements.showFeaturedBadge.checked,
            pricingDisclaimer: form.elements.pricingDisclaimer.value.trim() || null,
            calculatorHeading: form.elements.calculatorHeading.value.trim() || null,
            calculatorDescription: form.elements.calculatorDescription.value.trim() || null,
            calculatorCtaText: form.elements.calculatorCtaText.value.trim()
        };

        if (payload.minEventCount > payload.maxEventCount ||
            payload.defaultEventCount < payload.minEventCount ||
            payload.defaultEventCount > payload.maxEventCount) {
            showMessage("Check the minimum, maximum and default event counts.", true);
            return;
        }

        try {
            state.settings = await api("/admin/pricing-settings", {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showMessage("Pricing settings saved.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function togglePackage(id) {
        const item = state.packages.find((entry) => entry.id === id);
        if (!item) return;

        const payload = {
            name: item.name,
            slug: item.slug,
            label: item.label,
            description: item.description,
            category: item.category,
            price: item.price,
            currency: item.currency,
            ctaText: item.ctaText,
            featured: item.featured,
            published: !item.published,
            displayOrder: item.displayOrder,
            inclusions: item.inclusions
        };

        try {
            await api(`/admin/packages/${id}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            await loadPackages();
            showMessage(payload.published ? "Package published." : "Package unpublished.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function toggleAddon(id) {
        const item = state.addons.find((entry) => entry.id === id);
        if (!item) return;

        try {
            await api(`/admin/package-addons/${id}`, {
                method: "PUT",
                body: JSON.stringify({
                    ...item,
                    published: !item.published
                })
            });
            await loadAddons();
            showMessage(item.published ? "Service unpublished." : "Service published.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function deleteRecord(path, label, reload) {
        if (!window.confirm(`Delete this ${label}? This action cannot be undone.`)) return;

        try {
            await api(path, { method: "DELETE" });
            await reload();
            showMessage(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    function switchTab(tabId) {
        document.querySelectorAll(".package-tab").forEach((button) => {
            button.classList.toggle("active", button.dataset.tab === tabId);
        });

        document.querySelectorAll(".package-panel").forEach((panel) => {
            const active = panel.id === tabId;
            panel.hidden = !active;
            panel.classList.toggle("active", active);
        });
    }

    function bindEvents() {
        $("#logoutButton").addEventListener("click", () => MAKAuth.logout());

        document.querySelectorAll(".package-tab").forEach((button) => {
            button.addEventListener("click", () => switchTab(button.dataset.tab));
        });

        $("#addPackageButton").addEventListener("click", () => openPackageEditor());
        $("#addAddonButton").addEventListener("click", () => openAddonEditor());
        $("#addInclusionButton").addEventListener("click", () => addInclusionRow());

        $("#packageForm").addEventListener("submit", savePackage);
        $("#addonForm").addEventListener("submit", saveAddon);
        $("#settingsForm").addEventListener("submit", saveSettings);

        document.querySelectorAll("[data-close]").forEach((button) => {
            button.addEventListener("click", () => {
                $(`#${button.dataset.close}`).hidden = true;
            });
        });

        $("#packageForm").elements.name.addEventListener("input", (event) => {
            const slug = $("#packageForm").elements.slug;
            if (!$("#packageForm").elements.id.value) {
                slug.value = event.target.value.toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");
            }
        });

        $("#inclusionsList").addEventListener("click", (event) => {
            const row = event.target.closest(".inclusion-row");
            if (!row) return;

            if (event.target.classList.contains("remove-inclusion")) {
                row.remove();
            } else if (event.target.classList.contains("move-inclusion-up")) {
                const previous = row.previousElementSibling;
                if (previous) row.parentElement.insertBefore(row, previous);
            } else if (event.target.classList.contains("move-inclusion-down")) {
                const next = row.nextElementSibling;
                if (next) row.parentElement.insertBefore(next, row);
            }
        });

        $("#packagesList").addEventListener("click", (event) => {
            const button = event.target.closest("button[data-action]");
            if (!button) return;

            const id = Number(button.dataset.id);
            const item = state.packages.find((entry) => entry.id === id);
            if (!item) return;

            if (button.dataset.action === "edit-package") openPackageEditor(item);
            if (button.dataset.action === "toggle-package") togglePackage(id);
            if (button.dataset.action === "delete-package") {
                deleteRecord(`/admin/packages/${id}`, "package", loadPackages);
            }
        });

        $("#addonsList").addEventListener("click", (event) => {
            const button = event.target.closest("button[data-action]");
            if (!button) return;

            const id = Number(button.dataset.id);
            const item = state.addons.find((entry) => entry.id === id);
            if (!item) return;

            if (button.dataset.action === "edit-addon") openAddonEditor(item);
            if (button.dataset.action === "toggle-addon") toggleAddon(id);
            if (button.dataset.action === "delete-addon") {
                deleteRecord(`/admin/package-addons/${id}`, "service", loadAddons);
            }
        });
    }

    async function initialize() {
        if (!window.MAKAuth || !MAKAuth.getToken()) {
            window.location.replace("login.html");
            return;
        }

        bindEvents();

        try {
            await loadPackages();
            await loadAddons();
            await loadSettings();
        } catch (error) {
            showMessage(error.message || "Unable to load package management.", true);
        }
    }

    document.addEventListener("DOMContentLoaded", initialize);
})();
