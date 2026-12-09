
"use strict";

const API_BASE = "https://mak-photography-backend.onrender.com/api";

const ENDPOINTS = {
    services: `${API_BASE}/admin/services`,
    testimonials: `${API_BASE}/admin/testimonials`,
    sections: `${API_BASE}/admin/website-sections`,
    settings: `${API_BASE}/admin/website-settings`
};

const state = {
    services: [],
    testimonials: [],
    sections: [],
    settings: []
};

const $ = (id) => document.getElementById(id);

// --------------------------------------------------
// API HELPERS
// --------------------------------------------------

async function apiRequest(url, options = {}) {
    const response = await window.MAKAuth.fetchWithAuth(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (response.status === 204) return null;

    const responseText = await response.text();
    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const message =
            typeof data === "object" && data !== null
                ? data.message || data.error || JSON.stringify(data)
                : data || `Request failed (${response.status})`;

        throw new Error(message);
    }

    return data;
}

function showMessage(message, type = "success") {
    const element = $("contentMessage");
    if (!element) return;

    element.textContent = message;
    element.className = `content-message ${type}`;

    window.clearTimeout(showMessage.timeout);

    showMessage.timeout = window.setTimeout(() => {
        element.className = "content-message";
        element.textContent = "";
    }, 4000);
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getNumber(id, fallback = 0) {
    const value = Number($(id).value);
    return Number.isFinite(value) ? value : fallback;
}

function setButtonLoading(button, loading, normalText) {
    button.disabled = loading;
    button.textContent = loading ? "Saving..." : normalText;
}

function resetForm(formId, titleId, title) {
    $(formId).reset();

    const hiddenId = $(formId).querySelector('input[type="hidden"]');
    if (hiddenId) hiddenId.value = "";

    $(titleId).textContent = title;
}

// --------------------------------------------------
// TAB NAVIGATION
// --------------------------------------------------

function initializeTabs() {
    document.querySelectorAll(".content-tab").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".content-tab")
                .forEach(tab => tab.classList.remove("active"));

            document.querySelectorAll(".content-panel")
                .forEach(panel => panel.classList.remove("active"));

            button.classList.add("active");

            const panelId = `${button.dataset.tab}Panel`;
            const selectedPanel = document.getElementById(panelId);

            if (!selectedPanel) {
                console.error(`Website content panel not found: ${panelId}`);
                return;
            }

            selectedPanel.classList.add("active");
        });
    });
}

// --------------------------------------------------
// SERVICES
// --------------------------------------------------

async function loadServices() {
    state.services = await apiRequest(ENDPOINTS.services);
    renderServices();
}

function renderServices() {
    const container = $("servicesList");

    if (!state.services.length) {
        container.innerHTML =
            '<p class="content-empty">No services added yet.</p>';
        return;
    }

    container.innerHTML = state.services.map(service => `
        <article class="content-item">
            <div>
                <h3>${escapeHtml(service.name)}</h3>
                <p>${escapeHtml(service.category || "Uncategorised")}</p>
                <p>${escapeHtml(service.description || "")}</p>
                <p>Slug: ${escapeHtml(service.slug)}</p>
                <p>Order: ${service.displayOrder ?? 0}</p>

                <div class="content-status ${service.published ? "published" : "hidden"}">
                    ${service.published ? "PUBLISHED" : "HIDDEN"}
                </div>
            </div>

            <div class="content-item-actions">
                <button class="content-button secondary"
                        data-action="edit-service"
                        data-id="${service.id}">
                    Edit
                </button>

                <button class="content-button danger"
                        data-action="delete-service"
                        data-id="${service.id}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

function editService(id) {
    const service = state.services.find(item => item.id === Number(id));
    if (!service) return;

    $("serviceId").value = service.id;
    $("serviceName").value = service.name || "";
    $("serviceSlug").value = service.slug || "";
    $("serviceCategory").value = service.category || "";
    $("serviceDescription").value = service.description || "";
    $("serviceOrder").value = service.displayOrder ?? 0;
    $("servicePublished").checked = Boolean(service.published);

    $("serviceFormTitle").textContent = "Edit Photography Service";
    $("serviceName").focus();
}

async function saveService(event) {
    event.preventDefault();

    const id = $("serviceId").value;

    const request = {
        name: $("serviceName").value.trim(),
        slug: $("serviceSlug").value.trim(),
        category: $("serviceCategory").value.trim(),
        description: $("serviceDescription").value.trim(),
        displayOrder: getNumber("serviceOrder"),
        published: $("servicePublished").checked
    };

    const button = $("serviceForm").querySelector('[type="submit"]');
    setButtonLoading(button, true, "Save Service");

    try {
        await apiRequest(
            id ? `${ENDPOINTS.services}/${id}` : ENDPOINTS.services,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(request)
            }
        );

        resetForm(
            "serviceForm",
            "serviceFormTitle",
            "Add Photography Service"
        );

        await loadServices();
        showMessage("Photography service saved successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        setButtonLoading(button, false, "Save Service");
    }
}

async function deleteService(id) {
    const service = state.services.find(item => item.id === Number(id));
    if (!service) return;

    if (!confirm(`Delete "${service.name}"? This cannot be undone.`)) return;

    try {
        await apiRequest(`${ENDPOINTS.services}/${id}`, {
            method: "DELETE"
        });

        await loadServices();
        showMessage("Service deleted successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function initializeServiceSlug() {
    $("serviceName").addEventListener("input", () => {
        if ($("serviceId").value) return;

        $("serviceSlug").value = $("serviceName").value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    });
}

// --------------------------------------------------
// TESTIMONIALS
// --------------------------------------------------

async function loadTestimonials() {
    state.testimonials = await apiRequest(ENDPOINTS.testimonials);
    renderTestimonials();
}

function renderTestimonials() {
    const container = $("testimonialsList");

    if (!state.testimonials.length) {
        container.innerHTML =
            '<p class="content-empty">No testimonials added yet.</p>';
        return;
    }

    container.innerHTML = state.testimonials.map(item => `
        <article class="content-item">
            <div>
                <h3>${escapeHtml(item.clientName)}</h3>
                <p>${escapeHtml(item.eventType || "Event not specified")}</p>
                <p>${escapeHtml(item.review)}</p>
                <p>Rating: ${"★".repeat(item.rating || 0)}</p>
                <p>Order: ${item.displayOrder ?? 0}</p>

                <div class="content-status ${item.published ? "published" : "hidden"}">
                    ${item.published ? "PUBLISHED" : "HIDDEN"}
                </div>
            </div>

            <div class="content-item-actions">
                <button class="content-button secondary"
                        data-action="edit-testimonial"
                        data-id="${item.id}">
                    Edit
                </button>

                <button class="content-button danger"
                        data-action="delete-testimonial"
                        data-id="${item.id}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

function editTestimonial(id) {
    const item = state.testimonials.find(
        testimonial => testimonial.id === Number(id)
    );

    if (!item) return;

    $("testimonialId").value = item.id;
    $("clientName").value = item.clientName || "";
    $("eventType").value = item.eventType || "";
    $("testimonialReview").value = item.review || "";
    $("testimonialRating").value = item.rating || 5;
    $("testimonialOrder").value = item.displayOrder ?? 0;
    $("testimonialPublished").checked = Boolean(item.published);

    $("testimonialFormTitle").textContent = "Edit Testimonial";
    $("clientName").focus();
}

async function saveTestimonial(event) {
    event.preventDefault();

    const id = $("testimonialId").value;

    const request = {
        clientName: $("clientName").value.trim(),
        eventType: $("eventType").value.trim(),
        review: $("testimonialReview").value.trim(),
        rating: getNumber("testimonialRating", 5),
        displayOrder: getNumber("testimonialOrder"),
        published: $("testimonialPublished").checked
    };

    const button = $("testimonialForm").querySelector('[type="submit"]');
    setButtonLoading(button, true, "Save Testimonial");

    try {
        await apiRequest(
            id ? `${ENDPOINTS.testimonials}/${id}` : ENDPOINTS.testimonials,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(request)
            }
        );

        resetForm(
            "testimonialForm",
            "testimonialFormTitle",
            "Add Testimonial"
        );

        await loadTestimonials();
        showMessage("Testimonial saved successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        setButtonLoading(button, false, "Save Testimonial");
    }
}

async function deleteTestimonial(id) {
    const item = state.testimonials.find(
        testimonial => testimonial.id === Number(id)
    );

    if (!item) return;

    if (!confirm(`Delete testimonial from "${item.clientName}"?`)) return;

    try {
        await apiRequest(`${ENDPOINTS.testimonials}/${id}`, {
            method: "DELETE"
        });

        await loadTestimonials();
        showMessage("Testimonial deleted successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

// --------------------------------------------------
// WEBSITE SECTIONS
// --------------------------------------------------

async function loadSections() {
    state.sections = await apiRequest(ENDPOINTS.sections);
    renderSections();
}

function renderSections() {
    const container = $("sectionsList");

    if (!state.sections.length) {
        container.innerHTML =
            '<p class="content-empty">No website sections configured yet.</p>';
        return;
    }

    container.innerHTML = state.sections.map(section => `
        <article class="content-item">
            <div>
                <h3>${escapeHtml(section.heading || section.sectionKey)}</h3>
                <p>Key: ${escapeHtml(section.sectionKey)}</p>
                <p>${escapeHtml(section.subtitle || "")}</p>
                <p>Order: ${section.displayOrder ?? 0}</p>

                <div class="content-status ${section.visible ? "published" : "hidden"}">
                    ${section.visible ? "VISIBLE" : "HIDDEN"}
                </div>
            </div>

            <div class="content-item-actions">
                <button class="content-button secondary"
                        data-action="edit-section"
                        data-id="${section.id}">
                    Edit
                </button>

                <button class="content-button danger"
                        data-action="delete-section"
                        data-id="${section.id}">
                    Delete
                </button>
            </div>
        </article>
    `).join("");
}

function editSection(id) {
    const section = state.sections.find(item => item.id === Number(id));
    if (!section) return;

    $("sectionId").value = section.id;
    $("sectionKey").value = section.sectionKey || "";
    $("sectionHeading").value = section.heading || "";
    $("sectionSubtitle").value = section.subtitle || "";
    $("sectionOrder").value = section.displayOrder ?? 0;
    $("sectionVisible").checked = Boolean(section.visible);

    $("sectionFormTitle").textContent = "Edit Website Section";
    $("sectionKey").focus();
}

async function saveSection(event) {
    event.preventDefault();

    const id = $("sectionId").value;

    const request = {
        sectionKey: $("sectionKey").value.trim(),
        heading: $("sectionHeading").value.trim(),
        subtitle: $("sectionSubtitle").value.trim(),
        displayOrder: getNumber("sectionOrder"),
        visible: $("sectionVisible").checked
    };

    const button = $("sectionForm").querySelector('[type="submit"]');
    setButtonLoading(button, true, "Save Section");

    try {
        await apiRequest(
            id ? `${ENDPOINTS.sections}/${id}` : ENDPOINTS.sections,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(request)
            }
        );

        resetForm(
            "sectionForm",
            "sectionFormTitle",
            "Add Website Section"
        );

        $("sectionVisible").checked = true;

        await loadSections();
        showMessage("Website section saved successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        setButtonLoading(button, false, "Save Section");
    }
}

async function deleteSection(id) {
    const section = state.sections.find(item => item.id === Number(id));
    if (!section) return;

    if (!confirm(`Delete section "${section.sectionKey}"?`)) return;

    try {
        await apiRequest(`${ENDPOINTS.sections}/${id}`, {
            method: "DELETE"
        });

        await loadSections();
        showMessage("Website section deleted successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

// --------------------------------------------------
// BUSINESS DETAILS / WEBSITE SETTINGS
// --------------------------------------------------

const SETTING_FIELDS = {
    business_name: "businessName",
    tagline: "tagline",
    whatsapp_number: "whatsappNumber",
    contact_email: "contactEmail",
    instagram_url: "instagramUrl",
    facebook_url: "facebookUrl",
    business_location: "businessLocation",
    about_description: "aboutDescription",
    hero_heading: "heroHeading",
    hero_subtitle: "heroSubtitle"
};

async function loadSettings() {
    state.settings = await apiRequest(ENDPOINTS.settings);

    Object.entries(SETTING_FIELDS).forEach(([key, fieldId]) => {
        const setting = state.settings.find(item => item.settingKey === key);
        $(fieldId).value = setting?.settingValue || "";
    });
}

async function saveSettings(event) {
    event.preventDefault();

    const button = $("settingsForm").querySelector('[type="submit"]');
    setButtonLoading(button, true, "Save Business Details");

    try {
        for (const [key, fieldId] of Object.entries(SETTING_FIELDS)) {
            await apiRequest(ENDPOINTS.settings, {
                method: "PUT",
                body: JSON.stringify({
                    settingKey: key,
                    settingValue: $(fieldId).value.trim(),
                    valueType: "TEXT"
                })
            });
        }

        await loadSettings();
        showMessage("Business details saved successfully.");
    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        setButtonLoading(button, false, "Save Business Details");
    }
}

// --------------------------------------------------
// EVENT DELEGATION
// --------------------------------------------------

function initializeListActions() {
    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const { action, id } = button.dataset;

        switch (action) {
            case "edit-service":
                editService(id);
                break;
            case "delete-service":
                deleteService(id);
                break;
            case "edit-testimonial":
                editTestimonial(id);
                break;
            case "delete-testimonial":
                deleteTestimonial(id);
                break;
            case "edit-section":
                editSection(id);
                break;
            case "delete-section":
                deleteSection(id);
                break;
        }
    });
}

// --------------------------------------------------
// INITIALIZATION
// --------------------------------------------------

async function initializeWebsiteContent() {
    initializeTabs();
    initializeListActions();
    initializeServiceSlug();

    $("serviceForm").addEventListener("submit", saveService);
    $("testimonialForm").addEventListener("submit", saveTestimonial);
    $("sectionForm").addEventListener("submit", saveSection);
    $("settingsForm").addEventListener("submit", saveSettings);

    $("cancelServiceEdit").addEventListener("click", () => {
        resetForm(
            "serviceForm",
            "serviceFormTitle",
            "Add Photography Service"
        );
    });

    $("cancelTestimonialEdit").addEventListener("click", () => {
        resetForm(
            "testimonialForm",
            "testimonialFormTitle",
            "Add Testimonial"
        );
    });

    $("cancelSectionEdit").addEventListener("click", () => {
        resetForm(
            "sectionForm",
            "sectionFormTitle",
            "Add Website Section"
        );

        $("sectionVisible").checked = true;
    });

    $("logoutButton").addEventListener("click", () => {
        window.MAKAuth.logout();
    });

    try {
        await Promise.all([
            loadServices(),
            loadTestimonials(),
            loadSections(),
            loadSettings()
        ]);
    } catch (error) {
        showMessage(
            `Unable to load website content: ${error.message}`,
            "error"
        );
    }
}

document.addEventListener("DOMContentLoaded", initializeWebsiteContent);
