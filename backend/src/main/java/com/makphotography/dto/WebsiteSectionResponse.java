package com.makphotography.dto;

import lombok.Data;

@Data
public class WebsiteSectionResponse {

    private Long id;
    private String sectionKey;
    private String heading;
    private String subtitle;
    private Boolean visible;
    private Integer displayOrder;
}