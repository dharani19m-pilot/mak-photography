package com.makphotography.controller;

import com.makphotography.entity.PackageAddon;
import com.makphotography.repository.PackageAddonRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/package-addons")
@CrossOrigin(origins = {
    "http://localhost:5500",
    "http://127.0.0.1:5500"
})
public class PublicPackageAddonController {

    private final PackageAddonRepository packageAddonRepository;

    public PublicPackageAddonController(
            PackageAddonRepository packageAddonRepository) {
        this.packageAddonRepository = packageAddonRepository;
    }

    @GetMapping
    public List<PackageAddon> getPublishedAddons() {
        return packageAddonRepository.findByPublishedTrueOrderByDisplayOrderAsc();
    }
}