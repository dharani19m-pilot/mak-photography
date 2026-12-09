package com.makphotography.dto;

import lombok.Data;

@Data
public class TestimonialResponse {

    private Long id;
    private String clientName;
    private String eventType;
    private String review;
    private Integer rating;
    private Boolean published;
    private Integer displayOrder;
}