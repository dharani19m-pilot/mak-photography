
/*
 * MAK Photography — Public Website Content Integration
 *
 * This is a separate file.
 * It does not replace your existing script.js or CSS.
 *
 * Existing gallery, portfolio, lightbox, package calculator,
 * quotation and booking functionality remain untouched.
 */

"use strict";

(() => {
    const API_BASE_URL = "https://mak-photography-backend.onrender.com/api/public";

    const endpoints = {
        services: `${API_BASE_URL}/services`,
        testimonials: `${API_BASE_URL}/testimonials`,
        sections: `${API_BASE_URL}/website-sections`,
        settings: `${API_BASE_URL}/website-settings`
    };

    const get = (selector, root = document) =>
        root.querySelector(selector);

    function firstValue(object, ...keys) {
        for (const key of keys) {
            const value = object?.[key];

            if (
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
            ) {
                return value;
            }
        }

        return null;
    }

    async function fetchPublic(endpoint) {
        const response = await fetch(endpoint, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(
                `${endpoint} returned HTTP ${response.status}`
            );
        }

        return response.json();
    }

    function normalizeList(data) {
        if (Array.isArray(data)) return data;

        if (Array.isArray(data?.content)) {
            return data.content;
        }

        if (Array.isArray(data?.items)) {
            return data.items;
        }

        if (Array.isArray(data?.data)) {
            return data.data;
        }

        return [];
    }

    function settingMap(data) {
        const rows = normalizeList(data);
        const map = {};

        rows.forEach(row => {
            const key = firstValue(
                row,
                "settingKey",
                "key"
            );

            const value = firstValue(
                row,
                "settingValue",
                "value"
            );

            if (key && value !== null) {
                map[String(key)] = String(value);
            }
        });

        // Also support a plain key/value JSON response.
        if (
            !rows.length &&
            data &&
            typeof data === "object" &&
            !Array.isArray(data)
        ) {
            Object.entries(data).forEach(([key, value]) => {
                if (
                    value !== null &&
                    value !== undefined &&
                    typeof value !== "object"
                ) {
                    map[key] = String(value);
                }
            });
        }

        return map;
    }

    function setText(element, value) {
        if (
            element &&
            value !== undefined &&
            value !== null &&
            String(value).trim() !== "" &&
            String(value).trim() !== "undefined"
        ) {
            element.textContent = String(value);
        }
    }


    function applySettings(settings) {

        // HERO
        // Only update when a non-empty value is configured.
        // The original hero image and background remain untouched.

        setText(
            get(".hero-content h1"),
            settings.hero_heading
        );

        setText(
            get(".hero-description"),
            settings.hero_subtitle
        );

        // ABOUT
        // Preserve the existing profile, name and image.

        const aboutDescriptions = document.querySelectorAll(
            ".about-content .about-description"
        );

        if (
            settings.about_description &&
            aboutDescriptions.length
        ) {
            aboutDescriptions[0].textContent =
                settings.about_description;
        }

        // CONTACT EMAIL

        const contactLink = get(
            ".contact-preview a.primary-button"
        );

        if (
            contactLink &&
            settings.contact_email
        ) {
            const email = settings.contact_email.trim();

            contactLink.href = `mailto:${email}`;
        }

        // WHATSAPP
        // Expose configured number without interfering
        // with the existing booking calculator.

        if (settings.whatsapp_number) {
            document.documentElement.dataset.makWhatsapp =
                settings.whatsapp_number;
        }

        // SOCIAL LINKS
        // Update only if matching elements already exist.

        const socialMappings = [
            [
                "instagram_url",
                'a[data-social="instagram"]'
            ],
            [
                "facebook_url",
                'a[data-social="facebook"]'
            ]
        ];

        socialMappings.forEach(([key, selector]) => {
            const link = get(selector);

            if (link && settings[key]) {
                link.href = settings[key];
                link.hidden = false;
            }
        });
    }

    function applySections(data) {
        normalizeList(data).forEach(section => {

            const key = firstValue(
                section,
                "sectionKey",
                "key"
            );

            if (!key) return;

            const selectors = {
                hero: "#home",
                introduction: "#introduction",
                portfolio: "#portfolio",
                services: "#services",
                about: "#about",
                packages: "#packages",
                quotation: "#quotation",
                booking: "#booking",
                contact: "#contact"
            };

            const target = get(
                selectors[String(key).toLowerCase()]
            );

            if (!target) return;

            const visible =
                section.visible ?? section.isVisible;

            if (typeof visible === "boolean") {
                target.hidden = !visible;
            }

            const heading = firstValue(
                section,
                "heading"
            );

            const subtitle = firstValue(
                section,
                "subtitle"
            );

            const headingTarget = get(
                ".services-heading h2, " +
                ".packages-heading h2, " +
                ".quotation-heading h2, h2",
                target
            );

            const subtitleTarget = get(
                ".services-heading > p:not(.section-label), " +
                ".packages-heading > p:not(.section-label), " +
                ".quotation-heading > p",
                target
            );

            setText(headingTarget, heading);
            setText(subtitleTarget, subtitle);
        });
    }



    function renderServices(data) {
        const list = get("#services .services-list");
        if (!list) {
            console.warn("MAK: Existing services list was not found.");
            return;
        }
    
        const services = normalizeList(data)
            .filter(service =>
                service.published === true || service.isPublished === true
            )
            .sort((a, b) =>
                Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0)
            );
    
        // Keep the original HTML services if the API has no published entries.
        if (!services.length) return;
    
        const fragment = document.createDocumentFragment();
    
        services.forEach((service, index) => {
            const name = firstValue(service, "name", "title");
            const description = firstValue(service, "description");
            const imageUrl = firstValue(service, "imageUrl", "image_url");
    
            if (!name) return;
    
            const row = document.createElement("article");
            row.className = "service-row";
            row.classList.toggle("has-image", Boolean(imageUrl));
    
            const number = document.createElement("span");
            number.className = "service-number";
            number.textContent = String(index + 1).padStart(2, "0");
    
            const copy = document.createElement("div");
            copy.className = "service-row-copy";
    
            const heading = document.createElement("h3");
            heading.textContent = name;
            copy.appendChild(heading);
    
            if (description) {
                const paragraph = document.createElement("p");
                paragraph.textContent = description;
                copy.appendChild(paragraph);
            }
    
            row.appendChild(number);
    
            if (imageUrl) {
                const image = document.createElement("img");
                image.className = "service-row-image";
                image.src = imageUrl;
                image.alt = name;
                image.loading = "lazy";
                image.onerror = () => image.remove();
    
                row.appendChild(image);
            }
    
            row.appendChild(copy);
            fragment.appendChild(row);
        });
    
        if (fragment.childNodes.length) {
            list.replaceChildren(fragment);
        }
    }    
    

    function renderTestimonials(data) {

        const testimonials = normalizeList(data).filter(
            item =>
                item.published === true ||
                item.isPublished === true
        );

        // Do not create an empty testimonials section.

        if (!testimonials.length) return;

        let section = get("#testimonials");

        if (!section) {
            section = document.createElement("section");

            section.id = "testimonials";
            section.className = "services-section";
            section.style.padding = "100px 6%";
            section.style.background = "#F8F6F1";
            section.style.color = "#242321";

            const heading = document.createElement("div");
            heading.className = "services-heading";

            const label = document.createElement("p");
            label.className = "section-label";
            label.textContent = "KIND WORDS";

            const title = document.createElement("h2");
            title.textContent =
                "Stories shared by our clients.";

            heading.append(label, title);

            const grid = document.createElement("div");

            grid.className = "services-grid";
            grid.style.display = "grid";
            grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(260px, 1fr))";
            grid.style.gap = "24px";
            grid.style.marginTop = "40px";
            grid.dataset.testimonialGrid = "true";

            section.append(heading, grid);

            const contact = get("#contact");

            if (contact?.parentNode) {
                contact.parentNode.insertBefore(
                    section,
                    contact
                );
            } else {
                get("main")?.appendChild(section);
            }
        }

        const grid = get(
            "[data-testimonial-grid]",
            section
        );

        if (!grid) return;

        const fragment = document.createDocumentFragment();

        testimonials.forEach(item => {

            const review = firstValue(
                item,
                "review",
                "message",
                "text"
            );

            const client = firstValue(
                item,
                "clientName",
                "name"
            );

            if (!review || !client) return;

            const card = document.createElement("article");
            card.className = "service-card";

            const rating = Number(
                firstValue(item, "rating") || 5
            );

            const stars = document.createElement("span");
            stars.className = "service-number";

            stars.textContent = "★".repeat(
                Math.max(1, Math.min(5, rating))
            );

            const quote = document.createElement("p");

            quote.textContent = `“${review}”`;

            const name = document.createElement("h3");
            name.textContent = client;

            card.append(stars, quote, name);

            const eventType = firstValue(
                item,
                "eventType"
            );

            if (eventType) {
                const event = document.createElement("p");
                event.textContent = eventType;
                card.appendChild(event);
            }

            fragment.appendChild(card);
        });

        if (fragment.childNodes.length) {
            grid.replaceChildren(fragment);
        }
    }

    async function loadSafely(
        label,
        endpoint,
        handler
    ) {
        try {
            const data = await fetchPublic(endpoint);
            handler(data);

        } catch (error) {

            // Existing static website content remains visible
            // when an endpoint is unavailable.

            console.warn(
                `MAK public content: ${label} was not updated.`,
                error
            );
        }
    }

    document.addEventListener(
        "DOMContentLoaded",
        () => {

            Promise.all([

                loadSafely(
                    "business details",
                    endpoints.settings,
                    data => applySettings(settingMap(data))
                ),

                loadSafely(
                    "website sections",
                    endpoints.sections,
                    applySections
                ),

                loadSafely(
                    "services",
                    endpoints.services,
                    renderServices
                ),

                loadSafely(
                    "testimonials",
                    endpoints.testimonials,
                    renderTestimonials
                )

            ]);

        }
    );

})();
