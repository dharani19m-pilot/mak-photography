package com.makphotography.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.makphotography.entity.PackageInclusion;

@Repository
public interface PackageInclusionRepository
        extends JpaRepository<PackageInclusion, Long> {

    List<PackageInclusion> findByPackageEntityIdOrderByDisplayOrderAsc(
        Long packageId
    );
}
