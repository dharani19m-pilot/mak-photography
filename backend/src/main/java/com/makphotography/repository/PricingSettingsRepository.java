package com.makphotography.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.makphotography.entity.PricingSettings;

@Repository
public interface PricingSettingsRepository
        extends JpaRepository<PricingSettings, Long> {
}
