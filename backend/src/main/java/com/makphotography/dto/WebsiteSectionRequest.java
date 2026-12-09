package com.makphotography.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class WebsiteSectionRequest {

    @NotBlank
    @Size(max = 100)
    private String sectionKey;

    @Size(max = 255)
    private String heading;

    private String subtitle;
    private Boolean visible = true;
    private Integer displayOrder = 0;
}