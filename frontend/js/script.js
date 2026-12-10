// MAK Photography — frontend interactions
// This is the static-site version. Enquiries open WhatsApp; they are not stored yet.

"use strict";

// -----------------------------------
// MOBILE NAVIGATION
// -----------------------------------
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("active");
        menuToggle.textContent = isOpen ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("active");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// -----------------------------------
// DYNAMIC PORTFOLIO — SPRING BOOT API
// -----------------------------------

const API_BASE_URL = "https://mak-photography-backend.onrender.com/api/public";

const portfolioGrid = document.getElementById("portfolioGrid");
const filterButtons = document.querySelectorAll(".filter-btn");

const galleryDetail = document.getElementById("galleryDetail");
const galleryPhotosGrid = document.getElementById("galleryPhotosGrid");

const portfolioHeading = document.querySelector(".portfolio-heading");
const portfolioFilters = document.querySelector(".portfolio-filters");

const backToPortfolio = document.getElementById("backToPortfolio");

const galleryDetailTitle = document.getElementById("galleryDetailTitle");
const galleryDetailCategory = document.getElementById("galleryDetailCategory");
const galleryDetailDescription = document.getElementById("galleryDetailDescription");
const galleryDetailCover = document.getElementById("galleryDetailCover");
const galleryPhotoCount = document.getElementById("galleryPhotoCount");

let activeGalleryPhotos = [];

let portfolioItems = [];

function normalizeCategory(category) {
    return (category || "")
        .toLowerCase()
        .replace(/[^a-z]/g, "");
}

function applyPortfolioFilter(selectedCategory) {

    portfolioItems.forEach((item) => {

        const itemCategory = item.dataset.category;

        const matches = selectedCategory === "all" ||
            itemCategory === selectedCategory;

        item.hidden = !matches;
    });
}

function createGalleryCard(gallery, index) {

    const article = document.createElement("article");
    article.className = "portfolio-item";
    article.dataset.slug = gallery.slug;

    article.dataset.category = normalizeCategory(gallery.category);

    const image = document.createElement("img");
    image.src = gallery.coverImageUrl;
    image.alt = gallery.title || "MAK Photography gallery";
    image.loading = "lazy";

    const caption = document.createElement("div");
    caption.className = "portfolio-caption";

    const category = document.createElement("span");
    category.textContent =
        `${String(index + 1).padStart(2, "0")} / ${(gallery.category || "STORY").toUpperCase()}`;

    const title = document.createElement("h3");
    title.textContent = gallery.title;

    caption.append(category, title);
    article.append(image, caption);

    // Open the full gallery when a visitor selects its cover card.
    article.addEventListener("click", () => {
        openGalleryDetail(gallery.slug);
    });

    return article;
}

async function loadPublishedGalleries() {

    if (!portfolioGrid) return;

    portfolioGrid.replaceChildren();

    const loadingMessage = document.createElement("p");
    loadingMessage.className = "portfolio-status";
    loadingMessage.textContent = "Loading our stories...";

    portfolioGrid.appendChild(loadingMessage);

    try {

        const response = await fetch(`${API_BASE_URL}/galleries`);

        if (!response.ok) {
            throw new Error(`Gallery API returned HTTP ${response.status}`);
        }

        const galleries = await response.json();

        portfolioGrid.replaceChildren();

        const galleriesWithCovers = galleries.filter(
            (gallery) => gallery.coverImageUrl
        );

        if (!galleriesWithCovers.length) {

            const emptyMessage = document.createElement("p");
            emptyMessage.className = "portfolio-status";
            emptyMessage.textContent =
                "Our stories are being prepared. Please visit again soon.";

            portfolioGrid.appendChild(emptyMessage);
            portfolioItems = [];
            return;
        }

        galleriesWithCovers.forEach((gallery, index) => {

            const card = createGalleryCard(gallery, index);
            portfolioGrid.appendChild(card);

        });

        portfolioItems = Array.from(
            portfolioGrid.querySelectorAll(".portfolio-item")
        );

        const activeFilter = document.querySelector(".filter-btn.active");
        applyPortfolioFilter(activeFilter?.dataset.filter || "all");

    } catch (error) {

        console.error("Unable to load galleries:", error);

        portfolioItems = [];
        portfolioGrid.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.className = "portfolio-status";
        errorMessage.textContent =
            "We're unable to load our stories right now. Please try again later.";

        portfolioGrid.appendChild(errorMessage);
    }
}


// -----------------------------------
// PUBLIC GALLERY DETAIL VIEW
// -----------------------------------

async function openGalleryDetail(slug, updateUrl = true) {

    if (!galleryDetail || !slug) return;

    // Update browser URL
    if (updateUrl) {
        const url = new URL(window.location.href);
        url.searchParams.set("gallery", slug);
        url.hash = "portfolio";

        history.pushState(
            { gallerySlug: slug },
            "",
            url
        );
    }

    // Hide the portfolio listing
    portfolioHeading.hidden = true;
    portfolioFilters.hidden = true;
    portfolioGrid.hidden = true;

    galleryDetail.hidden = false;

    galleryPhotosGrid.replaceChildren();

    const loadingMessage = document.createElement("p");
    loadingMessage.className = "portfolio-status";
    loadingMessage.textContent = "Loading photographs...";

    galleryPhotosGrid.appendChild(loadingMessage);

    galleryDetail.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const [galleryResponse, photosResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/galleries/${encodeURIComponent(slug)}`),
            fetch(`${API_BASE_URL}/galleries/${encodeURIComponent(slug)}/photos`)
        ]);

        if (!galleryResponse.ok) {
            throw new Error("Unable to load gallery details.");
        }

        if (!photosResponse.ok) {
            throw new Error("Unable to load gallery photographs.");
        }

        const gallery = await galleryResponse.json();
        const photos = await photosResponse.json();

        activeGalleryPhotos = photos;

        galleryDetailTitle.textContent = gallery.title;
        galleryDetailCategory.textContent =
            (gallery.category || "Photography").toUpperCase();

        galleryDetailDescription.textContent =
            gallery.description || "";

        galleryDetailCover.src = gallery.coverImageUrl;
        galleryDetailCover.alt = gallery.title;
        galleryDetailCover.hidden = !gallery.coverImageUrl;

        galleryPhotoCount.textContent =
            `${photos.length} photographs`;

        galleryPhotosGrid.replaceChildren();

        if (photos.length === 0) {
            galleryPhotosGrid.textContent =
                "Photographs are being added to this gallery.";
            return;
        }

        photos.forEach(photo => {
            const article = document.createElement("article");
            article.className = "gallery-photo-item";

            const image = document.createElement("img");
            image.src = photo.secureUrl;
            image.alt = photo.altText || photo.caption || gallery.title;
            image.loading = "lazy";

            article.appendChild(image);
            galleryPhotosGrid.appendChild(article);
        });

    } catch (error) {
        console.error("Unable to open gallery:", error);

        galleryPhotosGrid.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.className = "portfolio-status";
        errorMessage.textContent =
            "Unable to load this gallery. Please try again.";

        galleryPhotosGrid.appendChild(errorMessage);
    }
}

// Open a gallery directly when its URL is shared
const initialGallerySlug =
    new URL(window.location.href).searchParams.get("gallery");

if (initialGallerySlug) {
    openGalleryDetail(initialGallerySlug, false);
}

// Back to portfolio listing
function showPortfolioView() {

    galleryDetail.hidden = true;

    portfolioHeading.hidden = false;
    portfolioFilters.hidden = false;
    portfolioGrid.hidden = false;

    activeGalleryPhotos = [];

    document.getElementById("portfolio").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

if (backToPortfolio) {
    backToPortfolio.addEventListener("click", () => {

        const url = new URL(window.location.href);
        url.searchParams.delete("gallery");
        url.hash = "portfolio";

        history.pushState(
            { gallerySlug: null },
            "",
            url
        );

        showPortfolioView();
    });
}

// -----------------------------------
// BROWSER BACK / FORWARD NAVIGATION
// -----------------------------------

window.addEventListener("popstate", () => {

    const url = new URL(window.location.href);
    const gallerySlug = url.searchParams.get("gallery");

    if (gallerySlug) {
        openGalleryDetail(gallerySlug, false);
    } else {
        showPortfolioView();
    }
});


filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        filterButtons.forEach((item) =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        applyPortfolioFilter(button.dataset.filter);
    });
});

// Load galleries when the page opens.
loadPublishedGalleries();


// -----------------------------------
// IMAGE LIGHTBOX
// -----------------------------------
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closeButton = document.getElementById("lightboxClose");
const nextButton = document.getElementById("lightboxNext");
const prevButton = document.getElementById("lightboxPrev");

let visibleImages = [];
let currentImageIndex = 0;

function refreshVisibleImages() {
    visibleImages = Array.from(
        document.querySelectorAll(
            ".gallery-photo-item img"
        )
    );
}

function showLightboxImage(index) {
    if (!visibleImages.length) return;

    currentImageIndex =
        (index + visibleImages.length) % visibleImages.length;

    const image = visibleImages[currentImageIndex];

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt || "MAK Photography";
}

function openLightbox(image) {
    refreshVisibleImages();

    const index = visibleImages.indexOf(image);

    if (index < 0) return;

    showLightboxImage(index);
    lightbox.hidden = false;
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeLightbox() {
    lightbox.hidden = true;
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
    document.body.style.overflow = "";
}

document.addEventListener("click", event => {
    const image = event.target.closest(
        ".portfolio-item img, .gallery-photo-item img"
    );

    if (image) {
        openLightbox(image);
    }
});

closeButton?.addEventListener("click", closeLightbox);

nextButton?.addEventListener("click", () => {
    showLightboxImage(currentImageIndex + 1);
});

prevButton?.addEventListener("click", () => {
    showLightboxImage(currentImageIndex - 1);
});

lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

document.addEventListener("keydown", event => {
    if (!lightbox || lightbox.hidden) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") {
        showLightboxImage(currentImageIndex + 1);
    }
    if (event.key === "ArrowLeft") {
        showLightboxImage(currentImageIndex - 1);
    }
});

// -----------------------------------
// DATABASE-DRIVEN PACKAGES, QUOTATION & ENQUIRY
// -----------------------------------
const packageSelect = document.getElementById("packageSelect");
const eventCount = document.getElementById("eventCount");
const selectedPackage = document.getElementById("selectedPackage");
const selectedEventsLabel = document.getElementById("selectedEvents");
const addonTotal = document.getElementById("addonTotal");
const totalPrice = document.getElementById("totalPrice");
const bookingForm = document.getElementById("bookingForm");
const weddingDateInput = document.getElementById("weddingDate");
const bookingPackage = document.getElementById("bookingPackage");
const whatsappNumber = "918754767917"; // Confirm before production.

const pricingState = {
    packages: [],
    addons: [],
    settings: {}
};

const weddingEventInputs = Array.from(
    document.querySelectorAll('input[name="weddingEvents"]')
);

function formatPrice(amount, currency = pricingState.settings.currency || "INR") {
    const numericAmount = Number(amount || 0);

    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        }).format(numericAmount);
    } catch (error) {
        return `${currency} ${numericAmount.toLocaleString("en-IN")}`;
    }
}

function escapePricingHtml(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function fetchPricingData(path) {
    const response = await fetch(`${API_BASE_URL}${path}`);

    if (!response.ok) {
        throw new Error(`Pricing API ${path} returned HTTP ${response.status}`);
    }

    return response.json();
}

function getSelectedEventNames() {
    return weddingEventInputs
        .filter(input => input.checked)
        .map(input => {
            const label = input.closest("label");
            return label?.querySelector("span")?.textContent.trim() ||
                input.value;
        });
}

function getSelectedPackageRecord() {
    const selectedId = packageSelect?.value;

    return pricingState.packages.find(
        item => String(item.id) === String(selectedId)
    );
}

function getSelectedAddonInputs() {
    return Array.from(
        document.querySelectorAll(
            ".addon-option input[type='checkbox']:checked"
        )
    );
}

function getSelectedAddonNames() {
    return getSelectedAddonInputs().map(
        input => input.dataset.name
    );
}

function getQuotation() {
    const selectedPackageRecord = getSelectedPackageRecord();

    if (!selectedPackageRecord) return null;

    const eventNames = getSelectedEventNames();
    const events = eventNames.length;

    const extraEventCharge = Number(
        pricingState.settings.extraEventCharge ?? 0
    );

    const extraEventTotal =
        Math.max(0, events - 1) * extraEventCharge;

    const selectedAddons = getSelectedAddonInputs();

    const addonsTotal = selectedAddons.reduce(
        (total, input) => total + Number(input.value || 0),
        0
    );

    const packagePrice = Number(selectedPackageRecord.price || 0);

    const total =
        packagePrice + extraEventTotal + addonsTotal;

    return {
        packageId: selectedPackageRecord.id,
        packageName: selectedPackageRecord.name,
        packagePrice,
        events,
        eventNames,
        extraEventCharge,
        extraEventTotal,
        addonNames: getSelectedAddonNames(),
        addonsTotal,
        total,
        currency: selectedPackageRecord.currency ||
            pricingState.settings.currency ||
            "INR"
    };
}

function calculateQuotation() {
    const quotation = getQuotation();

    if (!quotation) {
        if (selectedPackage) selectedPackage.textContent = "—";
        if (selectedEventsLabel) selectedEventsLabel.textContent = "—";
        if (addonTotal) addonTotal.textContent = "—";
        if (totalPrice) totalPrice.textContent = "Contact us";
        return null;
    }

    if (selectedPackage) {
        selectedPackage.textContent =
            formatPrice(quotation.packagePrice, quotation.currency);
    }

    if (selectedEventsLabel) {
        const eventText = quotation.events === 1
            ? "1 event"
            : `${quotation.events} events`;

        const extraText = quotation.extraEventTotal > 0
            ? ` (+ ${formatPrice(quotation.extraEventTotal, quotation.currency)})`
            : "";

        selectedEventsLabel.textContent = eventText + extraText;
    }

    if (addonTotal) {
        addonTotal.textContent =
            formatPrice(quotation.addonsTotal, quotation.currency);
    }

    if (totalPrice) {
        totalPrice.textContent =
            formatPrice(quotation.total, quotation.currency);
    }

    return quotation;
}

function syncBookingPackageFromCalculator() {
    if (bookingPackage && packageSelect) {
        bookingPackage.value = packageSelect.value;
    }
}

function syncCalculatorFromBooking() {
    if (packageSelect && bookingPackage?.value) {
        packageSelect.value = bookingPackage.value;
        calculateQuotation();
    }
}

function renderPackageCards() {
    const grid = document.querySelector(
        ".packages-section .packages-grid"
    );

    if (!grid) return;

    if (!pricingState.packages.length) {
        grid.innerHTML =
            '<p class="portfolio-status">Our collections are being updated. Please contact us for details.</p>';
        return;
    }

    grid.innerHTML = pricingState.packages.map(item => {
        const inclusions = Array.isArray(item.inclusions)
            ? item.inclusions
            : [];

        const settings = pricingState.settings;

        const showPrice = settings.showPrices !== false;
        const showFeaturedBadge = settings.showFeaturedBadge !== false;

        const priceMarkup = showPrice
            ? `<div class="package-price">${formatPrice(item.price, item.currency || settings.currency || "INR")}</div>`
            : "";

        const featuredMarkup =
            item.featured && showFeaturedBadge
                ? `<span class="package-badge">${escapePricingHtml(item.label || "Most Popular")}</span>`
                : "";

        return `
            <article class="package-card ${item.featured ? "featured" : ""}">
                ${featuredMarkup}
                <h3>${escapePricingHtml(item.name)}</h3>
                ${item.description
                    ? `<p>${escapePricingHtml(item.description)}</p>`
                    : ""}
                ${priceMarkup}
                <ul>
                    ${inclusions.map(value =>
                        `<li>${escapePricingHtml(value)}</li>`
                    ).join("")}
                </ul>
                <a href="#booking" class="package-button"
                   data-package-id="${escapePricingHtml(item.id)}">
                    ${escapePricingHtml(item.ctaText || "Enquire Now")} ↗
                </a>
            </article>`;
    }).join("");

    grid.querySelectorAll("[data-package-id]").forEach(link => {
        link.addEventListener("click", () => {
            if (packageSelect) {
                packageSelect.value = link.dataset.packageId;
                syncBookingPackageFromCalculator();
                calculateQuotation();
            }
            if (bookingPackage) {
                bookingPackage.value = link.dataset.packageId;
            }
        });
    });
}

function renderPackageOptions() {
    if (packageSelect) {
        packageSelect.innerHTML = pricingState.packages.map(item =>
            `<option value="${escapePricingHtml(item.id)}">${escapePricingHtml(item.name)}</option>`
        ).join("");
    }

    if (bookingPackage) {
        bookingPackage.innerHTML = `
            <option value="">Not sure yet</option>
            ${pricingState.packages.map(item =>
                `<option value="${escapePricingHtml(item.id)}">${escapePricingHtml(item.name)}</option>`
            ).join("")}`;
    }

    const defaultId = pricingState.settings.defaultPackageId;
    const hasDefault = pricingState.packages.some(
        item => String(item.id) === String(defaultId)
    );

    if (packageSelect && pricingState.packages.length) {
        packageSelect.value = String(
            hasDefault ? defaultId : pricingState.packages[0].id
        );
    }

    syncBookingPackageFromCalculator();
}

function renderAddonOptions() {
    const addonRows = Array.from(
        document.querySelectorAll(".addon-option")
    );

    const addons = [...pricingState.addons].sort(
        (a, b) => a.displayOrder - b.displayOrder
    );

    console.log("Existing add-on rows:", addonRows.length);
    console.log("API add-ons:", addons.length);

    addonRows.forEach((label, index) => {
        const item = addons[index];

        if (!item) {
            label.hidden = true;
            return;
        }

        label.hidden = false;

        const checkbox = label.querySelector('input[type="checkbox"]');
        const name = label.querySelector("span");
        const price = label.querySelector("strong");

        if (!checkbox || !name || !price) {
            console.error("Invalid add-on HTML row:", label);
            return;
        }

        // Preserve the existing checkbox and its selection.
        checkbox.value = Number(item.price || 0);
        checkbox.dataset.id = item.id;
        checkbox.dataset.name = item.name;
        checkbox.classList.add("dynamic-pricing-addon");

        name.textContent = item.name;

        price.textContent =
            `+ ${formatPrice(item.price, item.currency || "INR")}`;

        // Avoid registering duplicate listeners.
        checkbox.onchange = calculateQuotation;
    });

    console.log("Add-ons successfully connected.");
}

function applyPricingSettings() {
    const settings = pricingState.settings;

    const quotationSection =
        document.querySelector(".quotation-section");

    const calculatorHeading =
        quotationSection?.querySelector(".quotation-heading h2");

    const calculatorDescription =
        quotationSection?.querySelector(
            ".quotation-heading > p:not(.section-label)"
        );

    const formHeading =
        quotationSection?.querySelector(".quotation-form h3");

    const formDescription =
        quotationSection?.querySelector(
            ".quotation-form .form-description"
        );

    const whatsappButton =
        document.getElementById("whatsappButton");

    if (calculatorHeading && settings.calculatorHeading) {
        calculatorHeading.textContent = settings.calculatorHeading;
    }

    if (calculatorDescription && settings.calculatorDescription) {
        calculatorDescription.textContent =
            settings.calculatorDescription;
    }

    if (formHeading && settings.calculatorHeading) {
        formHeading.textContent = settings.calculatorHeading;
    }

    if (formDescription && settings.calculatorDescription) {
        formDescription.textContent =
            settings.calculatorDescription;
    }

    if (whatsappButton && settings.calculatorCtaText) {
        whatsappButton.textContent =
            `${settings.calculatorCtaText} ↗`;
    }
}

async function loadPublicPricing() {
    try {
        const [packages, addons, settings] = await Promise.all([
            fetchPricingData("/packages"),
            fetchPricingData("/package-addons"),
            fetchPricingData("/pricing-settings")
        ]);

        pricingState.packages = Array.isArray(packages) ? packages : [];
        pricingState.addons = Array.isArray(addons) ? addons : [];
        pricingState.settings = settings || {};

        renderPackageCards();
        renderPackageOptions();
        renderAddonOptions();
        applyPricingSettings();
        calculateQuotation();

    } catch (error) {
        console.error("Unable to load public pricing:", error);

        const grid = document.querySelector(
            ".packages-section .packages-grid"
        );

        if (grid) {
            grid.innerHTML =
                '<p class="portfolio-status">Our packages are temporarily unavailable. Please contact us directly.</p>';
        }

        if (totalPrice) {
            totalPrice.textContent = "Contact us";
        }
    }
}

if (packageSelect) {
    packageSelect.addEventListener("change", () => {
        calculateQuotation();
        syncBookingPackageFromCalculator();
    });
}

weddingEventInputs.forEach(input =>
    input.addEventListener("change", calculateQuotation)
);

bookingPackage?.addEventListener(
    "change",
    syncCalculatorFromBooking
);

const whatsappButton = document.getElementById("whatsappButton");

whatsappButton?.addEventListener("click", () => {
    const quotation = calculateQuotation();

    if (!quotation) {
        alert("Please select a package before requesting a quotation.");
        return;
    }

    const message = `Hello MAK Photography!

I would like to enquire about a wedding photography package.

Package: ${quotation.packageName}
Events / services: ${quotation.eventNames.join(", ") || quotation.events}
Additional services: ${quotation.addonNames.length ? quotation.addonNames.join(", ") : "None"}
Estimated investment: ${formatPrice(quotation.total, quotation.currency)}

This is an indicative estimate. Please contact me to discuss availability and final pricing.
Thank you!`;

    window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
    );
});

// Set minimum wedding date to today in the visitor's local timezone.
if (weddingDateInput) {
    const today = new Date();

    weddingDateInput.min = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

if (bookingForm) {
    bookingForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!bookingForm.reportValidity()) return;

        const eventNames = getSelectedEventNames();

        if (!eventNames.length) {
            alert("Please select at least one event or service.");
            weddingEventInputs[0]?.focus();
            return;
        }

        const quotation = calculateQuotation();

        const name =
            document.getElementById("customerName")?.value.trim() || "";

        const phone =
            document.getElementById("customerPhone")?.value.trim() || "";

        const date = weddingDateInput?.value || "";

        const location =
            document.getElementById("weddingLocation")?.value.trim() || "";

        const additionalMessage =
            document.getElementById("bookingMessage")?.value.trim() || "";

        const bookingPackageName = pricingState.packages.find(
            item => String(item.id) === String(bookingPackage?.value)
        )?.name || quotation?.packageName || "Not sure yet";

        const formattedDate = date
            ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })
            : "Not provided";

        const message = `Hello MAK Photography!

I'd like to enquire about my wedding photography.

MY DETAILS
Name: ${name}
WhatsApp: ${phone}
Date: ${formattedDate}
Location: ${location}

MY COLLECTION
Preferred package: ${bookingPackageName}
Events / services: ${eventNames.join(", ")}
Additional services: ${quotation?.addonNames.join(", ") || "None"}
Estimated investment: ${quotation ? formatPrice(quotation.total, quotation.currency) : "To be discussed"}

Additional notes:
${additionalMessage || "None"}

Please let me know your availability and the final quotation.
Thank you!`;

        window.open(
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener,noreferrer"
        );
    });
}

loadPublicPricing();


// -----------------------------------
// ALIGN NAVIGATION WITH FIXED HEADER
// -----------------------------------

// Align each navigation target directly below the fixed header
function scrollToSection(target, updateHash = true) {
    if (!target) return;

    const header = document.querySelector("header");

    const headerBottom = header
        ? header.getBoundingClientRect().bottom
        : 0;

    const targetTop = target.getBoundingClientRect().top;

    const destination =
        window.scrollY + targetTop - headerBottom;

    window.scrollTo({
        top: destination,
        behavior: "smooth"
    });

    if (updateHash) {
        history.pushState(null, "", `#${target.id}`);
    }
}

// Handle navigation clicks
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();
        scrollToSection(target);
    });
});

// Handle direct links and browser refreshes with a hash
window.addEventListener("load", () => {
    if (window.location.hash) {
        const target = document.querySelector(
            window.location.hash
        );

        if (target) {
            requestAnimationFrame(() => {
                scrollToSection(target, false);
            });
        }
    }
});