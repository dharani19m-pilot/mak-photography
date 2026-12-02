package com.makphotography.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.PricingSettingsRequest;
import com.makphotography.dto.PricingSettingsResponse;
import com.makphotography.service.PricingSettingsService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pricing-settings")
public class PricingSettingsController {

    private final PricingSettingsService settingsService;

    @GetMapping
    public ResponseEntity<PricingSettingsResponse> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }

    @PutMapping
    public ResponseEntity<PricingSettingsResponse> updateSettings(
            @Valid @RequestBody PricingSettingsRequest request) {

        return ResponseEntity.ok(
            settingsService.updateSettings(request)
        );
    }
}
