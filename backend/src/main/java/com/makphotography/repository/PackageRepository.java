package com.makphotography.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.makphotography.entity.Package;

@Repository
public interface PackageRepository extends JpaRepository<Package, Long> {

    Optional<Package> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    List<Package> findAllByOrderByDisplayOrderAsc();

    List<Package> findByPublishedTrueOrderByDisplayOrderAsc();
}
