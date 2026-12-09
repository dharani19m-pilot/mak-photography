
const API_BASE_URL = "https://mak-photography-backend.onrender.com/api";

let galleryCache = [];
let createSlugManuallyEdited = false;

document.addEventListener("DOMContentLoaded", () => {

    // Logout
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", () => MAKAuth.logout());
    }

    // Load galleries
    loadGalleries();

    // Create Gallery events
    document.getElementById("createGalleryBtn")
        .addEventListener("click", openCreateModal);

    document.getElementById("createGalleryForm")
        .addEventListener("submit", createGallery);

    document.getElementById("closeCreateGalleryModal")
        .addEventListener("click", closeCreateModal);

    document.getElementById("cancelCreateGallery")
        .addEventListener("click", closeCreateModal);

    // Automatically generate slug from title
    document.getElementById("createTitle")
        .addEventListener("input", handleCreateTitleInput);

    document.getElementById("createSlug")
        .addEventListener("input", () => {
            createSlugManuallyEdited = true;
        });

    // Edit Gallery events
    document.getElementById("editGalleryForm")
        .addEventListener("submit", saveGallery);

    document.getElementById("closeGalleryModal")
        .addEventListener("click", closeEditModal);

    document.getElementById("cancelGalleryEdit")
        .addEventListener("click", closeEditModal);

    // Gallery card actions
    document.getElementById("galleryGrid")
        .addEventListener("click", handleGalleryAction);

    const params = new URLSearchParams(window.location.search);

    if (params.get("create") === "1") {
        openCreateModal();
    }
});


// ==========================================
// LOAD GALLERIES
// ==========================================

async function loadGalleries() {

    const loading = document.getElementById("galleryLoading");
    const error = document.getElementById("galleryError");
    const grid = document.getElementById("galleryGrid");
    const emptyMessage = document.getElementById("emptyGalleryMessage");

    loading.hidden = false;
    error.hidden = true;
    emptyMessage.hidden = true;
    grid.innerHTML = "";

    try {

        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/admin/galleries`
        );

        if (!response.ok) {
            throw new Error(
                `Unable to load galleries. HTTP ${response.status}`
            );
        }

        galleryCache = await response.json();

        const publishedCount =
            galleryCache.filter(gallery => gallery.published).length;

        document.getElementById("totalGalleries").textContent =
            galleryCache.length;

        document.getElementById("publishedGalleries").textContent =
            publishedCount;

        document.getElementById("draftGalleries").textContent =
            galleryCache.length - publishedCount;

        loading.hidden = true;

        if (galleryCache.length === 0) {
            emptyMessage.hidden = false;
            return;
        }

        galleryCache.forEach(gallery => {
            grid.appendChild(createGalleryCard(gallery));
        });

    } catch (exception) {

        loading.hidden = true;
        error.textContent = exception.message;
        error.hidden = false;

        console.error("Gallery loading error:", exception);
    }
}


// ==========================================
// CREATE GALLERY CARD
// ==========================================

function createGalleryCard(gallery) {

    const card = document.createElement("article");
    card.className = "management-gallery-card";

    if (gallery.coverImageUrl) {

        const image = document.createElement("img");

        image.src = gallery.coverImageUrl;
        image.alt = gallery.title || "Gallery cover";
        image.loading = "lazy";

        image.onerror = () => {
            const placeholder = createPlaceholder();
            image.replaceWith(placeholder);
        };

        card.appendChild(image);

    } else {

        card.appendChild(createPlaceholder());
    }

    const content = document.createElement("div");
    content.className = "management-gallery-content";

    const title = document.createElement("h3");
    title.textContent = gallery.title;

    const category = document.createElement("p");
    category.textContent =
        `Category: ${gallery.category || "Not specified"}`;

    const slug = document.createElement("p");
    slug.textContent = `Slug: ${gallery.slug}`;

    const order = document.createElement("p");
    order.textContent =
        `Display order: ${gallery.displayOrder ?? 0}`;

    const status = document.createElement("span");

    status.className =
        `gallery-status ${gallery.published ? "published" : "draft"}`;

    status.textContent =
        gallery.published ? "Published" : "Draft";

    const actions = document.createElement("div");
    actions.className = "management-gallery-actions";

    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = gallery.id;

    const publishButton = document.createElement("button");

    publishButton.type = "button";
    publishButton.textContent =
        gallery.published ? "Unpublish" : "Publish";

    publishButton.dataset.action = "toggle-publication";
    publishButton.dataset.id = gallery.id;

    actions.append(editButton, publishButton);

    content.append(
        title,
        category,
        slug,
        order,
        status,
        actions
    );

    card.appendChild(content);

    return card;
}


function createPlaceholder() {

    const placeholder = document.createElement("div");

    placeholder.className = "management-gallery-placeholder";
    placeholder.textContent = "No cover image";

    return placeholder;
}


// ==========================================
// CREATE GALLERY
// ==========================================

function openCreateModal() {

    const form = document.getElementById("createGalleryForm");

    form.reset();

    createSlugManuallyEdited = false;

    document.getElementById("createGalleryError").hidden = true;

    document.getElementById("createGalleryModal").hidden = false;

    document.getElementById("createTitle").focus();
}


function closeCreateModal() {

    document.getElementById("createGalleryModal").hidden = true;

    document.getElementById("createGalleryForm").reset();

    document.getElementById("createGalleryError").hidden = true;

    createSlugManuallyEdited = false;
}


function handleCreateTitleInput(event) {

    if (createSlugManuallyEdited) {
        return;
    }

    const title = event.target.value;

    document.getElementById("createSlug").value =
        generateSlug(title);
}


function generateSlug(value) {

    return value
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}


async function createGallery(event) {

    event.preventDefault();

    const submitButton =
        document.getElementById("submitCreateGallery");

    const error =
        document.getElementById("createGalleryError");

    const requestBody = {

        title: document.getElementById("createTitle")
            .value.trim(),

        slug: document.getElementById("createSlug")
            .value.trim(),

        description: document.getElementById("createDescription")
            .value.trim(),

        category: document.getElementById("createCategory")
            .value.trim(),

        coverImageUrl: null,

        published: false,

        displayOrder: Number(
            document.getElementById("createDisplayOrder").value
        )
    };

    error.hidden = true;

    // Validation
    if (!requestBody.title || !requestBody.slug) {

        error.textContent =
            "Gallery title and URL slug are required.";

        error.hidden = false;

        return;
    }

    if (requestBody.title.length > 150) {

        error.textContent =
            "Gallery title cannot exceed 150 characters.";

        error.hidden = false;

        return;
    }

    if (requestBody.slug.length > 180) {

        error.textContent =
            "URL slug cannot exceed 180 characters.";

        error.hidden = false;

        return;
    }

    if (requestBody.category.length > 80) {

        error.textContent =
            "Category cannot exceed 80 characters.";

        error.hidden = false;

        return;
    }

    if (!Number.isInteger(requestBody.displayOrder) ||
        requestBody.displayOrder < 0) {

        error.textContent =
            "Display order must be a non-negative whole number.";

        error.hidden = false;

        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating...";

    try {

        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestBody)
            }
        );

        if (!response.ok) {

            const responseText = await response.text();

            let message = responseText;

            try {
                const errorData = JSON.parse(responseText);

                message =
                    errorData.message ||
                    errorData.detail ||
                    errorData.title ||
                    responseText;

            } catch {
                // Keep original response text if it is not JSON.
            }

            throw new Error(
                message || `Gallery creation failed. HTTP ${response.status}`
            );
        }

        closeCreateModal();

        await loadGalleries();

        alert("Gallery created successfully! It is currently a draft.");

    } catch (exception) {

        error.textContent = exception.message;
        error.hidden = false;

        console.error("Gallery creation error:", exception);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Create Gallery";
    }
}


// ==========================================
// GALLERY CARD ACTIONS
// ==========================================

async function handleGalleryAction(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const galleryId = Number(button.dataset.id);

    if (button.dataset.action === "edit") {

        openEditModal(galleryId);

        return;
    }

    if (button.dataset.action === "toggle-publication") {

        await toggleGalleryPublication(galleryId, button);
    }
}


// ==========================================
// PUBLISH / UNPUBLISH
// ==========================================

async function toggleGalleryPublication(galleryId, button) {

    const gallery = galleryCache.find(
        gallery => gallery.id === galleryId
    );

    if (!gallery) {
        return;
    }

    const newStatus = !gallery.published;

    const action = newStatus ? "publish" : "unpublish";

    if (!confirm(
        `Are you sure you want to ${action} "${gallery.title}"?`
    )) {
        return;
    }

    button.disabled = true;
    button.textContent = "Updating...";

    try {

        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${galleryId}/publication`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    published: newStatus
                })
            }
        );

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(
                errorText ||
                `Publication update failed. HTTP ${response.status}`
            );
        }

        await loadGalleries();

        alert(
            newStatus
                ? "Gallery published successfully!"
                : "Gallery unpublished successfully!"
        );

    } catch (exception) {

        console.error("Publication update error:", exception);

        alert(`Unable to update gallery: ${exception.message}`);

        button.disabled = false;

        button.textContent =
            gallery.published ? "Unpublish" : "Publish";
    }
}


// ==========================================
// EDIT GALLERY
// ==========================================

function openEditModal(galleryId) {

    const gallery = galleryCache.find(
        gallery => gallery.id === galleryId
    );

    if (!gallery) {
        return;
    }

    document.getElementById("editGalleryId").value =
        gallery.id;

    document.getElementById("editTitle").value =
        gallery.title || "";

    document.getElementById("editSlug").value =
        gallery.slug || "";

    document.getElementById("editDescription").value =
        gallery.description || "";

    document.getElementById("editCategory").value =
        gallery.category || "";

    document.getElementById("editDisplayOrder").value =
        gallery.displayOrder ?? 0;

    document.getElementById("editGalleryError").hidden = true;

    document.getElementById("editGalleryModal").hidden = false;
}


function closeEditModal() {

    document.getElementById("editGalleryModal").hidden = true;
}


// ==========================================
// SAVE GALLERY
// ==========================================

async function saveGallery(event) {

    event.preventDefault();

    const galleryId =
        document.getElementById("editGalleryId").value;

    const saveButton =
        document.getElementById("saveGalleryButton");

    const error =
        document.getElementById("editGalleryError");

    const requestBody = {

        title: document.getElementById("editTitle")
            .value.trim(),

        slug: document.getElementById("editSlug")
            .value.trim(),

        description: document.getElementById("editDescription")
            .value.trim(),

        category: document.getElementById("editCategory")
            .value.trim(),

        displayOrder: Number(
            document.getElementById("editDisplayOrder").value
        )
    };

    error.hidden = true;

    if (!requestBody.title || !requestBody.slug) {

        error.textContent =
            "Gallery title and slug are required.";

        error.hidden = false;

        return;
    }

    if (!Number.isInteger(requestBody.displayOrder) ||
        requestBody.displayOrder < 0) {

        error.textContent =
            "Display order must be a non-negative whole number.";

        error.hidden = false;

        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        const response = await MAKAuth.fetchWithAuth(
            `${API_BASE_URL}/galleries/${galleryId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestBody)
            }
        );

        if (!response.ok) {

            const responseText = await response.text();

            throw new Error(
                responseText ||
                `Update failed. HTTP ${response.status}`
            );
        }

        closeEditModal();

        await loadGalleries();

        alert("Gallery updated successfully.");

    } catch (exception) {

        error.textContent = exception.message;
        error.hidden = false;

        console.error("Gallery update error:", exception);

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
}
