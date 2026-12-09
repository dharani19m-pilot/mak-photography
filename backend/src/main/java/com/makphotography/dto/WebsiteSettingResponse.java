package com.makphotography.dto;

import lombok.Data;

@Data
public class WebsiteSettingResponse {

    private String settingKey;
    private String settingValue;
    private String valueType;
}