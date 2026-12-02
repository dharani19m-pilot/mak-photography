package com.makphotography.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.PackageAddonRequest;
import com.makphotography.dto.PackageAddonResponse;
import com.makphotography.service.PackageAddonService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/package-addons")
public class PackageAddonController {

    private final PackageAddonService addonService;

    @GetMapping
    public ResponseEntity<List<PackageAddonResponse>> getAllAddons() {
        return ResponseEntity.ok(addonService.getAllAddons());
    }

    @PostMapping
    public ResponseEntity<PackageAddonResponse> createAddon(
            @Valid @RequestBody PackageAddonRequest request) {

        PackageAddonResponse response =
                addonService.createAddon(request);

        return ResponseEntity
                .created(URI.create(
                    "/api/admin/package-addons/" + response.id()
                ))
                .body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PackageAddonResponse> updateAddon(
            @PathVariable Long id,
            @Valid @RequestBody PackageAddonRequest request) {

        return ResponseEntity.ok(
            addonService.updateAddon(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddon(
            @PathVariable Long id) {

        addonService.deleteAddon(id);
        return ResponseEntity.noContent().build();
    }
}
