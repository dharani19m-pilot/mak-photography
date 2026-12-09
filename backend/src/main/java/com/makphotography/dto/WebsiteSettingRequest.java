package com.makphotography.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class WebsiteSettingRequest {

    @NotBlank
    @Size(max = 100)
    private String settingKey;

    private String settingValue;

    @NotBlank
    @Size(max = 30)
    private String valueType = "TEXT";
}