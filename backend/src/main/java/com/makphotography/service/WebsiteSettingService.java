package com.makphotography.service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.WebsiteSettingRequest;
import com.makphotography.dto.WebsiteSettingResponse;
import com.makphotography.entity.WebsiteSetting;
import com.makphotography.repository.WebsiteSettingRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class WebsiteSettingService {
	
	private static final Set<String> PUBLIC_SETTING_KEYS = Set.of(
	        "business_name",
	        "tagline",
	        "whatsapp_number",
	        "contact_email",
	        "instagram_url",
	        "facebook_url",
	        "business_location",
	        "about_description",
	        "hero_heading",
	        "hero_subtitle"
	);

    private final WebsiteSettingRepository repository;

    public WebsiteSettingResponse save(WebsiteSettingRequest request) {
        String key = request.getSettingKey().trim();

        WebsiteSetting entity = repository.findBySettingKey(key)
                .orElseGet(WebsiteSetting::new);

        entity.setSettingKey(key);
        entity.setSettingValue(request.getSettingValue());
        entity.setValueType(request.getValueType().trim().toUpperCase());

        return toResponse(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<WebsiteSettingResponse> getAll() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public WebsiteSettingResponse getByKey(String key) {
        return repository.findBySettingKey(key)
                .map(this::toResponse)
                .orElse(null);
    }

    private WebsiteSettingResponse toResponse(WebsiteSetting entity) {
        WebsiteSettingResponse response = new WebsiteSettingResponse();

        response.setSettingKey(entity.getSettingKey());
        response.setSettingValue(entity.getSettingValue());
        response.setValueType(entity.getValueType());

        return response;
    }
    
    @Transactional(readOnly = true)
    public List<WebsiteSettingResponse> getPublicSettings() {
        return repository.findAll().stream()
                .filter(setting -> PUBLIC_SETTING_KEYS.contains(setting.getSettingKey()))
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
}