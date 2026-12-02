package com.makphotography.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class TestimonialRequest {

    @NotBlank
    @Size(max = 150)
    private String clientName;

    @Size(max = 100)
    private String eventType;

    @NotBlank
    private String review;

    @Min(1)
    @Max(5)
    private Integer rating = 5;

    private Boolean published = false;
    private Integer displayOrder = 0;
}