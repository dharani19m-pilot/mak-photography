package com.makphotography.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "pricing_settings")
@Getter
@Setter
@NoArgsConstructor
public class PricingSettings {

    @Id
    private Long id;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "extra_event_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal extraEventCharge;

    @Column(name = "min_event_count", nullable = false)
    private Integer minEventCount;

    @Column(name = "max_event_count", nullable = false)
    private Integer maxEventCount;

    @Column(name = "default_event_count", nullable = false)
    private Integer defaultEventCount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "default_package_id")
    private Package defaultPackage;

    @Column(name = "section_visible", nullable = false)
    private boolean sectionVisible;

    @Column(name = "section_heading", nullable = false)
    private String sectionHeading;

    @Column(name = "section_subtitle")
    private String sectionSubtitle;

    @Column(name = "show_prices", nullable = false)
    private boolean showPrices;

    @Column(name = "show_featured_badge", nullable = false)
    private boolean showFeaturedBadge;

    @Column(name = "pricing_disclaimer")
    private String pricingDisclaimer;

    @Column(name = "calculator_heading")
    private String calculatorHeading;

    @Column(name = "calculator_description")
    private String calculatorDescription;

    @Column(name = "calculator_cta_text", nullable = false)
    private String calculatorCtaText;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
