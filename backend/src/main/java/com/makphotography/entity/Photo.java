package com.makphotography.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "photos")
public class Photo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "gallery_id", nullable = false)
    private Gallery gallery;

    @Column(name = "public_id", nullable = false,
            unique = true)
    private String publicId;

    @Column(name = "secure_url",
            nullable = false, columnDefinition = "TEXT")
    private String secureUrl;

    @Column(name = "original_filename")
    private String originalFilename;

    @Column(length = 500)
    private String caption;

    @Column(name = "alt_text", length = 500)
    private String altText;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

}