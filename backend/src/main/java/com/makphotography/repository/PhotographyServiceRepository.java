package com.makphotography.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.makphotography.entity.PhotographyService;

public interface PhotographyServiceRepository extends JpaRepository<PhotographyService, Long> {

    Optional<PhotographyService> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    List<PhotographyService> findAllByOrderByDisplayOrderAsc();

    List<PhotographyService> findByPublishedTrueOrderByDisplayOrderAsc();
}