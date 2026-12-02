
-- =============================================
-- V4: PACKAGE AND PRICING MANAGEMENT
-- =============================================

CREATE TABLE packages (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    label VARCHAR(100),
    description TEXT,
    category VARCHAR(100),
    price NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    cta_text VARCHAR(100) NOT NULL DEFAULT 'Enquire Now',
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_packages_price CHECK (price >= 0)
);

CREATE TABLE package_inclusions (
    id BIGSERIAL PRIMARY KEY,
    package_id BIGINT NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
    inclusion_text VARCHAR(255) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE package_addons (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    price NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    published BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_package_addons_price CHECK (price >= 0)
);

CREATE TABLE pricing_settings (
    id BIGINT PRIMARY KEY,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    extra_event_charge NUMERIC(12, 2) NOT NULL DEFAULT 8000,
    min_event_count INTEGER NOT NULL DEFAULT 1,
    max_event_count INTEGER NOT NULL DEFAULT 5,
    default_event_count INTEGER NOT NULL DEFAULT 2,
    default_package_id BIGINT REFERENCES packages(id) ON DELETE SET NULL,
    section_visible BOOLEAN NOT NULL DEFAULT TRUE,
    section_heading VARCHAR(255) NOT NULL DEFAULT 'Choose your experience.',
    section_subtitle TEXT,
    show_prices BOOLEAN NOT NULL DEFAULT TRUE,
    show_featured_badge BOOLEAN NOT NULL DEFAULT TRUE,
    pricing_disclaimer TEXT,
    calculator_heading VARCHAR(255),
    calculator_description TEXT,
    calculator_cta_text VARCHAR(100) NOT NULL DEFAULT 'Request on WhatsApp',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_extra_event_charge CHECK (extra_event_charge >= 0),
    CONSTRAINT chk_event_count CHECK (
        min_event_count >= 1
        AND max_event_count >= min_event_count
        AND default_event_count BETWEEN min_event_count AND max_event_count
    )
);

-- =============================================
-- INITIAL PACKAGES
-- =============================================

INSERT INTO packages
(name, slug, label, description, category, price, currency,
 cta_text, featured, published, display_order)
VALUES
('Essential Moments', 'essential-moments', 'ESSENTIAL',
 'Beautiful memories of your special day.',
 'Wedding', 25000, 'INR', 'Enquire Now', FALSE, TRUE, 1),

('Signature Wedding', 'signature-wedding', 'SIGNATURE',
 'A beautiful story of every emotion.',
 'Wedding', 45000, 'INR', 'Enquire Now', TRUE, TRUE, 2),

('Luxury Wedding Story', 'luxury-wedding-story', 'PREMIUM',
 'An unforgettable cinematic experience.',
 'Wedding', 75000, 'INR', 'Enquire Now', FALSE, TRUE, 3);

-- =============================================
-- INITIAL PACKAGE INCLUSIONS
-- =============================================

INSERT INTO package_inclusions (package_id, inclusion_text, display_order)
SELECT p.id, v.inclusion_text, v.display_order
FROM packages p
JOIN (VALUES
    ('essential-moments', 'Traditional photography', 1),
    ('essential-moments', 'One event coverage', 2),
    ('essential-moments', 'Professionally edited photos', 3),
    ('essential-moments', 'Digital photo delivery', 4),
    ('essential-moments', 'Online gallery', 5),

    ('signature-wedding', 'Candid photography', 1),
    ('signature-wedding', 'Traditional photography', 2),
    ('signature-wedding', 'Multiple event coverage', 3),
    ('signature-wedding', 'Professionally edited photos', 4),
    ('signature-wedding', 'Online photo gallery', 5),
    ('signature-wedding', 'Highlight photographs', 6),

    ('luxury-wedding-story', 'Candid and traditional photography', 1),
    ('luxury-wedding-story', 'Multiple event coverage', 2),
    ('luxury-wedding-story', 'Wedding cinematography', 3),
    ('luxury-wedding-story', 'Pre-wedding session', 4),
    ('luxury-wedding-story', 'Premium wedding album', 5),
    ('luxury-wedding-story', 'Online gallery', 6)
) AS v(slug, inclusion_text, display_order)
ON p.slug = v.slug;

-- =============================================
-- INITIAL ADDITIONAL SERVICES
-- =============================================

INSERT INTO package_addons
(name, description, category, price, currency, published, display_order)
VALUES
('Pre-wedding photoshoot', NULL, 'PRE_WEDDING', 10000, 'INR', TRUE, 1),
('Cinematic wedding film', NULL, 'CINEMATIC', 15000, 'INR', TRUE, 2),
('Premium wedding album', NULL, 'ALBUM', 8000, 'INR', TRUE, 3),
('Additional candid coverage', NULL, 'COVERAGE', 7000, 'INR', TRUE, 4);

-- =============================================
-- INITIAL CALCULATOR SETTINGS
-- =============================================

INSERT INTO pricing_settings (
    id,
    currency,
    extra_event_charge,
    min_event_count,
    max_event_count,
    default_event_count,
    default_package_id,
    section_visible,
    section_heading,
    section_subtitle,
    show_prices,
    show_featured_badge,
    pricing_disclaimer,
    calculator_heading,
    calculator_description,
    calculator_cta_text
)
SELECT
    1,
    'INR',
    8000,
    1,
    5,
    2,
    p.id,
    TRUE,
    'Choose your experience.',
    'Thoughtfully designed photography experiences for every kind of celebration.',
    TRUE,
    TRUE,
    'Final quotations depend on event duration, location and selected services.',
    'Create your experience.',
    'Choose your photography requirements and receive an estimated quotation.',
    'Request on WhatsApp'
FROM packages p
WHERE p.slug = 'signature-wedding';
