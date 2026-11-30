package com.makphotography.dto;

import jakarta.validation.constraints.NotNull;

public record SetGalleryPublicationRequest(
    @NotNull Boolean published
) {
}