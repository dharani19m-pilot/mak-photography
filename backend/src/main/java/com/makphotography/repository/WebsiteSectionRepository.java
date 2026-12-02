package com.makphotography.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.makphotography.entity.WebsiteSection;

public interface WebsiteSectionRepository extends JpaRepository<WebsiteSection, Long> {

    Optional<WebsiteSection> findBySectionKey(String sectionKey);

    List<WebsiteSection> findAllByOrderByDisplayOrderAsc();

    List<WebsiteSection> findByVisibleTrueOrderByDisplayOrderAsc();
}