package com.makphotography.dto;

import java.math.BigDecimal;

public record PricingSettingsResponse(
    String currency,
    BigDecimal extraEventCharge,
    Integer minEventCount,
    Integer maxEventCount,
    Integer defaultEventCount,
    Long defaultPackageId,
    boolean sectionVisible,
    String sectionHeading,
    String sectionSubtitle,
    boolean showPrices,
    boolean showFeaturedBadge,
    String pricingDisclaimer,
    String calculatorHeading,
    String calculatorDescription,
    String calculatorCtaText
) {}
