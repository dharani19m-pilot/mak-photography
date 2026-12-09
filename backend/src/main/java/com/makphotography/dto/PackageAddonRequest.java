package com.makphotography.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record PackageAddonRequest(

    @NotBlank
    @Size(max = 150)
    String name,

    String description,

    @Size(max = 100)
    String category,

    @NotNull
    @DecimalMin("0.00")
    BigDecimal price,

    @NotBlank
    @Size(min = 3, max = 3)
    String currency,

    boolean published,

    @NotNull
    @PositiveOrZero
    Integer displayOrder

) {}
