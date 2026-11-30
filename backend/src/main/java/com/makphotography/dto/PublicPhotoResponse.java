package com.makphotography.dto;

public record PublicPhotoResponse(
        Long id,
        String secureUrl,
        String caption,
        String altText,
        Integer displayOrder
) {
}