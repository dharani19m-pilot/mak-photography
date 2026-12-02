package com.makphotography.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PackageRequest(

    @NotBlank
    @Size(max = 150)
    String name,

    @NotBlank
    @Size(max = 180)
    @Pattern(
        regexp = "^[a-z0-9]+(?:-[a-z0-9]+)*$",
        message = "Slug must contain lowercase letters, numbers and hyphens"
    )
    String slug,

    @Size(max = 100)
    String label,

    String description,

    @Size(max = 100)
    String category,

    @NotNull
    @DecimalMin("0.00")
    BigDecimal price,

    @NotBlank
    @Size(min = 3, max = 3)
    String currency,

    @NotBlank
    @Size(max = 100)
    String ctaText,

    boolean featured,

    boolean published,

    @NotNull
    @jakarta.validation.constraints.PositiveOrZero
    Integer displayOrder,

    @NotNull
    @Size(min = 1, max = 30)
    List<@NotBlank @Size(max = 255) String> inclusions

) {}
