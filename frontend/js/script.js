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

const API_BASE_URL = "http://localhost:8080/api/public";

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
    if (galleryDetail && !galleryDetail.hidden) {
        visibleImages = Array.from(
            galleryPhotosGrid.querySelectorAll("img")
        );
        return;
    }
    visibleImages = portfolioItems
        .filter(item => !item.hidden && item.style.display !== "none")
        .map(item => item.querySelector("img"))
        .filter(Boolean);
}

function showLightboxImage(index) {
    if (!visibleImages.length || !lightbox || !lightboxImage) return;

    currentImageIndex = (index + visibleImages.length) % visibleImages.length;
    const image = visibleImages[currentImageIndex];
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "MAK Photography portfolio image";
}

function openLightbox(image) {
    refreshVisibleImages();
    const index = visibleImages.indexOf(image);
    if (index < 0 || !lightbox) return;

    showLightboxImage(index);
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeButton) closeButton.focus();
}

function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

if (portfolioGrid) {
    portfolioGrid.addEventListener("click", (event) => {
        const item = event.target.closest(".portfolio-item");
        if (!item || item.hidden) return;
        openGalleryDetail(item.dataset.slug);
    });
}

if (galleryPhotosGrid) {
    galleryPhotosGrid.addEventListener("click", event => {
        const image = event.target.closest("img");
        if (image) {
            openLightbox(image);
        }
    });
}

if (closeButton) closeButton.addEventListener("click", closeLightbox);
if (nextButton) nextButton.addEventListener("click", () => showLightboxImage(currentImageIndex + 1));
if (prevButton) prevButton.addEventListener("click", () => showLightboxImage(currentImageIndex - 1));

if (lightbox) {
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
    });
}

document.addEventListener("keydown", (event) => {
    if (!lightbox || !lightbox.classList.contains("active")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") showLightboxImage(currentImageIndex + 1);
    if (event.key === "ArrowLeft") showLightboxImage(currentImageIndex - 1);
});

// -----------------------------------
 // UNIFIED PACKAGE ESTIMATE & ENQUIRY
 // -----------------------------------
const packageSelect = document.getElementById("packageSelect");
const eventCount = document.getElementById("eventCount");
const selectedPackage = document.getElementById("selectedPackage");
const selectedEventsLabel = document.getElementById("selectedEvents");
const addonTotal = document.getElementById("addonTotal");
const totalPrice = document.getElementById("totalPrice");
const bookingForm = document.getElementById("bookingForm");
const weddingDateInput = document.getElementById("weddingDate");
const whatsappNumber = "918754767917"; // Confirm this business number before launch.

const addons = [
    document.getElementById("preWedding"),
    document.getElementById("cinematic"),
    document.getElementById("album"),
    document.getElementById("extraCandid")
].filter(Boolean);

const weddingEventInputs = Array.from(
    document.querySelectorAll('input[name="weddingEvents"]')
);

function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

function getSelectedEventNames() {
    return weddingEventInputs
        .filter(input => input.checked)
        .map(input => input.value);
}

function getSelectedAddonNames() {
    return addons
        .filter(addon => addon.checked)
        .map(addon => addon.closest("label")?.querySelector("span")?.textContent.trim())
        .filter(Boolean);
}

function getQuotation() {
    const basePrice = Number(packageSelect?.value || 0);
    const eventNames = getSelectedEventNames();
    const events = Math.max(eventNames.length, 1);
    const extraEventPrice = Math.max(0, events - 1) * 8000;
    const extrasPrice = addons.reduce(
        (sum, addon) => sum + (addon.checked ? Number(addon.value) : 0), 0
    );

    if (eventCount) eventCount.value = String(events);

    return {
        packageName: packageSelect?.options[packageSelect.selectedIndex]?.text
            .split(" — ")[0] || "Not selected",
        events,
        eventNames,
        extrasPrice,
        total: basePrice + extraEventPrice + extrasPrice,
        addonNames: getSelectedAddonNames()
    };
}

function calculateQuotation() {
    if (!packageSelect || !totalPrice) return null;

    const quotation = getQuotation();
    if (selectedPackage) selectedPackage.textContent = quotation.packageName;
    if (selectedEventsLabel) selectedEventsLabel.textContent = String(quotation.eventNames.length);
    if (addonTotal) addonTotal.textContent = formatINR(quotation.extrasPrice);
    totalPrice.textContent = formatINR(quotation.total);

    return quotation;
}

if (packageSelect) packageSelect.addEventListener("change", calculateQuotation);
weddingEventInputs.forEach(input => input.addEventListener("change", calculateQuotation));
addons.forEach(addon => addon.addEventListener("change", calculateQuotation));

calculateQuotation();

// Set the minimum wedding date to today using the visitor's local date.
if (weddingDateInput) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);
    weddingDateInput.min = localToday;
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
        const name = document.getElementById("customerName")?.value.trim() || "";
        const phone = document.getElementById("customerPhone")?.value.trim() || "";
        const date = weddingDateInput?.value || "";
        const location = document.getElementById("weddingLocation")?.value.trim() || "";
        const additionalMessage = document.getElementById("bookingMessage")?.value.trim() || "";

        const formattedDate = date
            ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                day: "numeric", month: "long", year: "numeric"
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
Package: ${quotation.packageName}
Events / services: ${eventNames.join(", ")}
Additional services: ${quotation.addonNames.length ? quotation.addonNames.join(", ") : "None"}
Estimated investment: ${formatINR(quotation.total)}

Additional notes:
${additionalMessage || "None"}

Please let me know your availability and the final quotation.
Thank you!`;

        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    });
}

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