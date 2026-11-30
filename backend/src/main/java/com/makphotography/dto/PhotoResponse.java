package com.makphotography.dto;

import java.time.LocalDateTime;

public record PhotoResponse(
    Long id,
    Long galleryId,
    String publicId,
    String secureUrl,
    String originalFilename,
    String caption,
    String altText,
    Integer displayOrder,
    LocalDateTime createdAt
) {}