package com.makphotography.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SetGalleryCoverRequest(
    @NotNull
    @Positive
    Long photoId
) {
}