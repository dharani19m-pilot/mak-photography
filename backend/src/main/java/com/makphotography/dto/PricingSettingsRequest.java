package com.makphotography.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PricingSettingsRequest(

    @NotBlank
    @Size(min = 3, max = 3)
    String currency,

    @NotNull
    @DecimalMin("0.00")
    BigDecimal extraEventCharge,

    @NotNull
    @Min(1)
    @Max(50)
    Integer minEventCount,

    @NotNull
    @Min(1)
    @Max(50)
    Integer maxEventCount,

    @NotNull
    @Min(1)
    @Max(50)
    Integer defaultEventCount,

    Long defaultPackageId,

    boolean sectionVisible,

    @NotBlank
    @Size(max = 255)
    String sectionHeading,

    String sectionSubtitle,

    boolean showPrices,

    boolean showFeaturedBadge,

    String pricingDisclaimer,

    @Size(max = 255)
    String calculatorHeading,

    String calculatorDescription,

    @NotBlank
    @Size(max = 100)
    String calculatorCtaText

) {}
