package com.makphotography.dto;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;

public record UpdatePhotoRequest(

    @Size(max = 500)
    String caption,

    @Size(max = 500)
    String altText,

    @Min(0)
    Integer displayOrder

) {}