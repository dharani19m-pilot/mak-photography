package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.PackageRequest;
import com.makphotography.dto.PackageResponse;
import com.makphotography.entity.Package;
import com.makphotography.entity.PackageInclusion;
import com.makphotography.exception.ResourceNotFoundException;
import com.makphotography.repository.PackageRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PackageService {

    private final PackageRepository packageRepository;

    public List<PackageResponse> getAllPackages() {
        return packageRepository.findAllByOrderByDisplayOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PackageResponse> getPublishedPackages() {
        return packageRepository.findByPublishedTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PackageResponse getPackageById(Long id) {
        return toResponse(findPackage(id));
    }

    public PackageResponse createPackage(PackageRequest request) {
        if (packageRepository.existsBySlug(request.slug())) {
            throw new IllegalArgumentException(
                "A package with this slug already exists."
            );
        }

        Package packageEntity = new Package();
        applyRequest(packageEntity, request);

        return toResponse(packageRepository.save(packageEntity));
    }

    public PackageResponse updatePackage(Long id, PackageRequest request) {
        Package packageEntity = findPackage(id);

        if (packageRepository.existsBySlugAndIdNot(
                request.slug(), id)) {
            throw new IllegalArgumentException(
                "Another package already uses this slug."
            );
        }

        applyRequest(packageEntity, request);

        return toResponse(packageRepository.save(packageEntity));
    }

    public void deletePackage(Long id) {
        Package packageEntity = findPackage(id);
        packageRepository.delete(packageEntity);
    }

    private Package findPackage(Long id) {
        return packageRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Package not found with ID: " + id
                    )
                );
    }

    private void applyRequest(
            Package packageEntity,
            PackageRequest request) {

        packageEntity.setName(request.name().trim());
        packageEntity.setSlug(request.slug().trim());
        packageEntity.setLabel(request.label());
        packageEntity.setDescription(request.description());
        packageEntity.setCategory(request.category());
        packageEntity.setPrice(request.price());
        packageEntity.setCurrency(request.currency().trim().toUpperCase());
        packageEntity.setCtaText(request.ctaText().trim());
        packageEntity.setFeatured(request.featured());
        packageEntity.setPublished(request.published());
        packageEntity.setDisplayOrder(request.displayOrder());

        packageEntity.clearInclusions();

        int order = 1;

        for (String inclusionText : request.inclusions()) {
            PackageInclusion inclusion = new PackageInclusion();
            inclusion.setInclusionText(inclusionText.trim());
            inclusion.setDisplayOrder(order++);
            packageEntity.addInclusion(inclusion);
        }
    }

    private PackageResponse toResponse(Package packageEntity) {
        List<String> inclusions = packageEntity.getInclusions()
                .stream()
                .sorted((a, b) ->
                    Integer.compare(
                        a.getDisplayOrder(),
                        b.getDisplayOrder()
                    )
                )
                .map(PackageInclusion::getInclusionText)
                .toList();

        return new PackageResponse(
            packageEntity.getId(),
            packageEntity.getName(),
            packageEntity.getSlug(),
            packageEntity.getLabel(),
            packageEntity.getDescription(),
            packageEntity.getCategory(),
            packageEntity.getPrice(),
            packageEntity.getCurrency(),
            packageEntity.getCtaText(),
            packageEntity.isFeatured(),
            packageEntity.isPublished(),
            packageEntity.getDisplayOrder(),
            inclusions
        );
    }
}
