package com.makphotography.dto;

public record LoginResponse(
    String accessToken,
    String tokenType,
    long expiresIn
) {}
