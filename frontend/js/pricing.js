
(() => {
    "use strict";

    const API = "https://mak-photography-backend.onrender.com/api";
    const WHATSAPP_NUMBER = "918754767917";

    const state = {
        packages: [],
        addons: [],
        settings: null
    };

    const $ = (id) => document.getElementById(id);

    async function getJson(path) {
        const response = await fetch(`${API}${path}`);

        if (!response.ok) {
            throw new Error(`Unable to load ${path} (${response.status})`);
        }

        return response.json();
    }

    function escapeHtml(value = "") {
        return String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatMoney(amount) {
        const currency = state.settings?.currency || "INR";

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        }).format(Number(amount || 0));
    }

    function renderPackageCards() {
        const container = $("publicPackagesGrid");
        if (!container) return;

        const settings = state.settings;

        const section = container.closest(".packages-section");

        if (section) {
            section.style.display = settings.sectionVisible ? "" : "none";
        }

        $("publicPackagesHeading").textContent =
            settings.sectionHeading || "Choose your experience.";

        $("publicPackagesSubtitle").textContent =
            settings.sectionSubtitle || "";

        $("publicPricingDisclaimer").textContent =
            settings.pricingDisclaimer || "";

        container.innerHTML = state.packages.map((item, index) => {
            const featured = item.featured && settings.showFeaturedBadge;
            const label = item.label || item.category || "PACKAGE";

            return `
                <article class="package-card ${featured ? "featured" : ""}">
                    ${featured
                        ? '<span class="popular-label">MOST POPULAR</span>'
                        : ""}

                    <p class="package-label">
                        ${String(index + 1).padStart(2, "0")} /
                        ${escapeHtml(label)}
                    </p>

                    <h3>${escapeHtml(item.name)}</h3>

                    <p class="package-description">
                        ${escapeHtml(item.description || "")}
                    </p>

                    ${settings.showPrices ? `
                        <div class="package-price">
                            <span>Starting from</span>
                            <h2>${formatMoney(item.price)}</h2>
                        </div>
                    ` : ""}

                    <ul>
                        ${(item.inclusions || []).map((inclusion) =>
                            `<li>${escapeHtml(inclusion)}</li>`
                        ).join("")}
                    </ul>

                    <a href="#booking" class="package-button">
                        ${escapeHtml(item.ctaText || "Enquire Now")} ↗
                    </a>
                </article>
            `;
        }).join("");
    }

    function renderPackageSelect() {
        const select = $("packageSelect");
        const bookingSelect = $("bookingPackage");

        if (!select) return;

        select.innerHTML = state.packages.map((item) => `
            <option value="${item.id}">
                ${escapeHtml(item.name)}
            </option>
        `).join("");

        if (bookingSelect) {
            bookingSelect.innerHTML = `
                <option value="">Not sure yet</option>
                ${state.packages.map((item) => `
                    <option value="${item.id}">
                        ${escapeHtml(item.name)}
                    </option>
                `).join("")}
            `;
        }

        const defaultId = state.settings.defaultPackageId;

        if (defaultId && state.packages.some((item) => item.id === defaultId)) {
            select.value = String(defaultId);
        } else if (state.packages.length) {
            select.value = String(state.packages[0].id);
        }

        if (bookingSelect) {
            bookingSelect.value = select.value;
        }
    }

    function renderEventOptions() {
        const select = $("eventCount");
        if (!select) return;

        const settings = state.settings;

        select.innerHTML = "";

        for (
            let count = settings.minEventCount;
            count <= settings.maxEventCount;
            count++
        ) {
            const option = document.createElement("option");
            option.value = String(count);
            option.textContent = `${count} ${count === 1 ? "Event" : "Events"}`;
            select.appendChild(option);
        }

        select.value = String(settings.defaultEventCount);
    }

    function renderAddons() {
        const container = $("publicAddons");
        if (!container) return;

        if (!state.addons.length) {
            container.innerHTML = "<p>No additional services available.</p>";
            return;
        }

        container.innerHTML = state.addons.map((item) => `
            <label class="addon-option">
                <input
                    type="checkbox"
                    class="dynamic-addon"
                    value="${Number(item.price)}"
                    data-id="${item.id}"
                    data-name="${escapeHtml(item.name)}"
                >
                <span>${escapeHtml(item.name)}</span>
                <strong>+ ${formatMoney(item.price)}</strong>
            </label>
        `).join("");

        container.querySelectorAll(".dynamic-addon").forEach((checkbox) => {
            checkbox.addEventListener("change", calculateQuotation);
        });
    }

    function getSelectedPackage() {
        const id = Number($("packageSelect")?.value);
        return state.packages.find((item) => item.id === id);
    }

    function getSelectedAddons() {
        return [...document.querySelectorAll(".dynamic-addon:checked")];
    }

    function calculateQuotation() {
        const selectedPackage = getSelectedPackage();

        if (!selectedPackage) return null;

        const eventCount = Number($("eventCount")?.value || 1);
        const extraEvents = Math.max(
            0,
            eventCount - 1
        );

        const extraEventTotal =
            extraEvents * Number(state.settings.extraEventCharge);

        const selectedAddons = getSelectedAddons();

        const addonsTotal = selectedAddons.reduce(
            (sum, item) => sum + Number(item.value),
            0
        );

        const total =
            Number(selectedPackage.price) +
            extraEventTotal +
            addonsTotal;

        const quotation = {
            packageName: selectedPackage.name,
            eventCount,
            addons: selectedAddons.map((item) => item.dataset.name),
            addonsTotal,
            extraEventTotal,
            total
        };

        $("selectedPackage").textContent = selectedPackage.name;
        $("selectedEvents").textContent = String(eventCount);
        $("addonTotal").textContent = formatMoney(addonsTotal);
        $("totalPrice").textContent = formatMoney(total);

        return quotation;
    }

    function syncBookingPackage() {
        const bookingSelect = $("bookingPackage");
        const packageSelect = $("packageSelect");

        if (bookingSelect && packageSelect) {
            bookingSelect.value = packageSelect.value;
        }
    }

    function syncCalculatorFromBooking() {
        const bookingSelect = $("bookingPackage");
        const packageSelect = $("packageSelect");

        if (!bookingSelect || !packageSelect || !bookingSelect.value) {
            return;
        }

        packageSelect.value = bookingSelect.value;
        calculateQuotation();
    }

    function bindCalculatorEvents() {
        $("packageSelect")?.addEventListener("change", () => {
            calculateQuotation();
            syncBookingPackage();
        });

        $("eventCount")?.addEventListener("change", calculateQuotation);

        $("bookingPackage")?.addEventListener(
            "change",
            syncCalculatorFromBooking
        );

        $("whatsappButton")?.addEventListener("click", () => {
            const quotation = calculateQuotation();
            if (!quotation) return;

            const message = `Hello MAK Photography!

I would like to enquire about a wedding photography package.

Package: ${quotation.packageName}
Number of events: ${quotation.eventCount}
Additional services: ${quotation.addons.length
                ? quotation.addons.join(", ")
                : "None"}
Estimated quotation: ${formatMoney(quotation.total)}

Please contact me to discuss availability and final pricing.
Thank you!`;

            const url =
                `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

            window.open(url, "_blank", "noopener,noreferrer");
        });
    }

    function renderCalculatorContent() {
        const settings = state.settings;

        $("calculatorHeading").textContent =
            settings.calculatorHeading || "Wedding package";

        $("calculatorDescription").textContent =
            settings.calculatorDescription || "";

        $("whatsappButton").textContent =
            `${settings.calculatorCtaText || "Request on WhatsApp"} ↗`;
    }

    async function initializePricing() {
        try {
            const [packages, addons, settings] = await Promise.all([
                getJson("/public/packages"),
                getJson("/public/package-addons"),
                getJson("/public/pricing-settings")
            ]);

            state.packages = packages;
            state.addons = addons;
            state.settings = settings;

            renderPackageCards();
            renderPackageSelect();
            renderEventOptions();
            renderAddons();
            renderCalculatorContent();
            bindCalculatorEvents();
            calculateQuotation();

        } catch (error) {
            console.error("Pricing initialization failed:", error);

            const container = $("publicPackagesGrid");
            if (container) {
                container.innerHTML =
                    "<p>Our packages are temporarily unavailable. Please contact us directly.</p>";
            }

            const addonsContainer = $("publicAddons");
            if (addonsContainer) {
                addonsContainer.textContent =
                    "Additional services are temporarily unavailable.";
            }
        }
    }

    document.addEventListener("DOMContentLoaded", initializePricing);
})();
