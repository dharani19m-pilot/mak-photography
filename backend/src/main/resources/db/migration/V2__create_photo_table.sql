CREATE TABLE photos (
    id BIGSERIAL PRIMARY KEY,

    gallery_id BIGINT NOT NULL,

    public_id VARCHAR(255) NOT NULL UNIQUE,

    secure_url TEXT NOT NULL,

    original_filename VARCHAR(255),

    caption VARCHAR(500),

    alt_text VARCHAR(500),

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_photo_gallery
        FOREIGN KEY (gallery_id)
        REFERENCES galleries(id)
        ON DELETE RESTRICT
);

CREATE INDEX idx_photos_gallery_id
    ON photos(gallery_id);