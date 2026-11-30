package com.makphotography.dto;

public record PublicGalleryResponse(
        Long id,
        String title,
        String slug,
        String description,
        String category,
        String coverImageUrl,
        Integer displayOrder
) {
}