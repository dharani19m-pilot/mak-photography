package com.makphotography.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PhotographyServiceRequest {

    @NotBlank
    @Size(max = 150)
    private String name;

    @NotBlank
    @Size(max = 180)
    private String slug;

    private String description;

    @Size(max = 100)
    private String category;

    private Boolean published = false;
    private Integer displayOrder = 0;
}