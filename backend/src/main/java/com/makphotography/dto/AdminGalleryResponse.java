package com.makphotography.dto;

public record AdminGalleryResponse(
        Long id,
        String title,
        String slug,
        String description,
        String category,
        String coverImageUrl,
        boolean published,
        Integer displayOrder
) {
}