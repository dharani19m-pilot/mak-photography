package com.makphotography.dto;

import java.math.BigDecimal;

public record PackageAddonResponse(
    Long id,
    String name,
    String description,
    String category,
    BigDecimal price,
    String currency,
    boolean published,
    Integer displayOrder
) {}
