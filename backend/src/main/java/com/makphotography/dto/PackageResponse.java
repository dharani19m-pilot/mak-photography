package com.makphotography.dto;

import java.math.BigDecimal;
import java.util.List;

public record PackageResponse(
    Long id,
    String name,
    String slug,
    String label,
    String description,
    String category,
    BigDecimal price,
    String currency,
    String ctaText,
    boolean featured,
    boolean published,
    Integer displayOrder,
    List<String> inclusions
) {}
