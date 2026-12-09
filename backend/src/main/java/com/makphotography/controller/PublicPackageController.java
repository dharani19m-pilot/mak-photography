package com.makphotography.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.PackageResponse;
import com.makphotography.service.PackageService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/public/packages")
public class PublicPackageController {

    private final PackageService packageService;

    @GetMapping
    public ResponseEntity<List<PackageResponse>> getPublishedPackages() {
        return ResponseEntity.ok(
            packageService.getPublishedPackages()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<PackageResponse> getPackage(
            @PathVariable Long id) {

        PackageResponse response =
                packageService.getPackageById(id);

        if (!response.published()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(response);
    }
}
