package com.makphotography.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.PricingSettingsRequest;
import com.makphotography.dto.PricingSettingsResponse;
import com.makphotography.entity.Package;
import com.makphotography.entity.PricingSettings;
import com.makphotography.exception.ResourceNotFoundException;
import com.makphotography.repository.PackageRepository;
import com.makphotography.repository.PricingSettingsRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PricingSettingsService {

    private static final Long SETTINGS_ID = 1L;

    private final PricingSettingsRepository settingsRepository;
    private final PackageRepository packageRepository;

    @Transactional(readOnly = true)
    public PricingSettingsResponse getSettings() {
        PricingSettings settings = findSettings();
        return toResponse(settings);
    }

    public PricingSettingsResponse updateSettings(
            PricingSettingsRequest request) {

        validateEventCounts(request);

        PricingSettings settings = findSettings();

        Package defaultPackage = null;

        if (request.defaultPackageId() != null) {
            defaultPackage = packageRepository
                    .findById(request.defaultPackageId())
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                            "Default package not found with ID: "
                                + request.defaultPackageId()
                        )
                    );
        }

        settings.setCurrency(request.currency().trim().toUpperCase());
        settings.setExtraEventCharge(request.extraEventCharge());
        settings.setMinEventCount(request.minEventCount());
        settings.setMaxEventCount(request.maxEventCount());
        settings.setDefaultEventCount(request.defaultEventCount());
        settings.setDefaultPackage(defaultPackage);

        settings.setSectionVisible(request.sectionVisible());
        settings.setSectionHeading(request.sectionHeading().trim());
        settings.setSectionSubtitle(request.sectionSubtitle());
        settings.setShowPrices(request.showPrices());
        settings.setShowFeaturedBadge(request.showFeaturedBadge());
        settings.setPricingDisclaimer(request.pricingDisclaimer());

        settings.setCalculatorHeading(request.calculatorHeading());
        settings.setCalculatorDescription(
            request.calculatorDescription()
        );
        settings.setCalculatorCtaText(
            request.calculatorCtaText().trim()
        );

        return toResponse(settingsRepository.save(settings));
    }

    private PricingSettings findSettings() {
        return settingsRepository.findById(SETTINGS_ID)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Pricing settings have not been initialized."
                    )
                );
    }

    private void validateEventCounts(PricingSettingsRequest request) {
        if (request.minEventCount() > request.maxEventCount()) {
            throw new IllegalArgumentException(
                "Minimum event count cannot exceed maximum event count."
            );
        }

        if (request.defaultEventCount() < request.minEventCount()
                || request.defaultEventCount() > request.maxEventCount()) {
            throw new IllegalArgumentException(
                "Default event count must be within the configured limits."
            );
        }
    }

    private PricingSettingsResponse toResponse(
            PricingSettings settings) {

        return new PricingSettingsResponse(
            settings.getCurrency(),
            settings.getExtraEventCharge(),
            settings.getMinEventCount(),
            settings.getMaxEventCount(),
            settings.getDefaultEventCount(),
            settings.getDefaultPackage() == null
                ? null
                : settings.getDefaultPackage().getId(),
            settings.isSectionVisible(),
            settings.getSectionHeading(),
            settings.getSectionSubtitle(),
            settings.isShowPrices(),
            settings.isShowFeaturedBadge(),
            settings.getPricingDisclaimer(),
            settings.getCalculatorHeading(),
            settings.getCalculatorDescription(),
            settings.getCalculatorCtaText()
        );
    }
}
