package com.makphotography.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateGalleryRequest(

    @NotBlank(message = "Title is required")
    @Size(max = 150)
    String title,

    @NotBlank(message = "Slug is required")
    @Size(max = 180)
    String slug,

    String description,

    @Size(max = 80)
    String category,

    String coverImageUrl,

    Boolean published,

    Integer displayOrder

) {}