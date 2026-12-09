package com.makphotography.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.makphotography.entity.WebsiteSetting;

public interface WebsiteSettingRepository extends JpaRepository<WebsiteSetting, Long> {

    Optional<WebsiteSetting> findBySettingKey(String settingKey);

    boolean existsBySettingKey(String settingKey);
}