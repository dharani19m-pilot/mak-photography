
-- ==========================================
-- V5: WEBSITE CONTENT MANAGEMENT
-- MAK Photography
-- ==========================================

-- ------------------------------------------
-- 1. WEBSITE SETTINGS
-- Stores editable homepage, about and contact
-- information using key-value configuration.
-- ------------------------------------------

CREATE TABLE website_settings (
    id BIGSERIAL PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    value_type VARCHAR(30) NOT NULL DEFAULT 'TEXT',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------
-- 2. WEBSITE SECTIONS
-- Controls headings, subtitles and visibility
-- of public website sections.
-- ------------------------------------------

CREATE TABLE website_sections (
    id BIGSERIAL PRIMARY KEY,
    section_key VARCHAR(100) NOT NULL UNIQUE,
    heading VARCHAR(255),
    subtitle TEXT,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------
-- 3. SERVICES
-- Photography services displayed publicly.
-- ------------------------------------------

CREATE TABLE services (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    category VARCHAR(100),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_services_published_order
ON services (is_published, display_order);

-- ------------------------------------------
-- 4. TESTIMONIALS
-- Client reviews displayed publicly.
-- ------------------------------------------

CREATE TABLE testimonials (
    id BIGSERIAL PRIMARY KEY,
    client_name VARCHAR(150) NOT NULL,
    event_type VARCHAR(100),
    review TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_testimonial_rating
        CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_testimonials_published_order
ON testimonials (is_published, display_order);
