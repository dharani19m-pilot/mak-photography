package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.PackageAddonRequest;
import com.makphotography.dto.PackageAddonResponse;
import com.makphotography.entity.PackageAddon;
import com.makphotography.exception.ResourceNotFoundException;
import com.makphotography.repository.PackageAddonRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PackageAddonService {

    private final PackageAddonRepository addonRepository;

    public List<PackageAddonResponse> getAllAddons() {
        return addonRepository.findAllByOrderByDisplayOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PackageAddonResponse> getPublishedAddons() {
        return addonRepository.findByPublishedTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PackageAddonResponse createAddon(PackageAddonRequest request) {
        PackageAddon addon = new PackageAddon();
        applyRequest(addon, request);

        return toResponse(addonRepository.save(addon));
    }

    public PackageAddonResponse updateAddon(
            Long id,
            PackageAddonRequest request) {

        PackageAddon addon = findAddon(id);
        applyRequest(addon, request);

        return toResponse(addonRepository.save(addon));
    }

    public void deleteAddon(Long id) {
        addonRepository.delete(findAddon(id));
    }

    private PackageAddon findAddon(Long id) {
        return addonRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Additional service not found with ID: " + id
                    )
                );
    }

    private void applyRequest(
            PackageAddon addon,
            PackageAddonRequest request) {

        addon.setName(request.name().trim());
        addon.setDescription(request.description());
        addon.setCategory(request.category());
        addon.setPrice(request.price());
        addon.setCurrency(request.currency().trim().toUpperCase());
        addon.setPublished(request.published());
        addon.setDisplayOrder(request.displayOrder());
    }

    private PackageAddonResponse toResponse(PackageAddon addon) {
        return new PackageAddonResponse(
            addon.getId(),
            addon.getName(),
            addon.getDescription(),
            addon.getCategory(),
            addon.getPrice(),
            addon.getCurrency(),
            addon.isPublished(),
            addon.getDisplayOrder()
        );
    }
}
