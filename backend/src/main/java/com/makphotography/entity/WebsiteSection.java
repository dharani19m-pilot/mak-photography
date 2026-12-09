package com.makphotography.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "website_sections")
@Data
@NoArgsConstructor
public class WebsiteSection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "section_key", nullable = false, unique = true, length = 100)
    private String sectionKey;

    @Column(length = 255)
    private String heading;

    @Column(columnDefinition = "TEXT")
    private String subtitle;

    @Column(name = "is_visible", nullable = false)
    private Boolean visible = true;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void updateTimestamp() {
        updatedAt = LocalDateTime.now();
    }
}