package com.makphotography.dto;

import lombok.Data;

@Data
public class PhotographyServiceResponse {

    private Long id;
    private String name;
    private String slug;
    private String description;
    private String category;
    private Boolean published;
    private Integer displayOrder;
}