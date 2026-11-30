package com.makphotography.dto;

import java.time.LocalDateTime;

public record GalleryResponse(
    Long id,
    String title,
    String slug,
    String description,
    String category,
    String coverImageUrl,
    boolean published,
    Integer displayOrder,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}