package com.makphotography.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.PricingSettingsResponse;
import com.makphotography.service.PricingSettingsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/public/pricing-settings")
public class PublicPricingSettingsController {

    private final PricingSettingsService settingsService;

    @GetMapping
    public ResponseEntity<PricingSettingsResponse> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }
}
