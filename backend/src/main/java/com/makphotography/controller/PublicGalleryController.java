package com.makphotography.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.PublicGalleryResponse;
import com.makphotography.dto.PublicPhotoResponse;
import com.makphotography.service.PublicGalleryService;

@RestController
@RequestMapping("/api/public/galleries")
@CrossOrigin(origins = {
	    "http://localhost:5500",
	    "http://127.0.0.1:5500"
	})
public class PublicGalleryController {

    private final PublicGalleryService publicGalleryService;

    public PublicGalleryController(
            PublicGalleryService publicGalleryService) {
        this.publicGalleryService = publicGalleryService;
    }

    // GET all published galleries
    @GetMapping
    public List<PublicGalleryResponse> getPublishedGalleries() {

        return publicGalleryService.getPublishedGalleries();
    }

    // GET one published gallery
    @GetMapping("/{slug}")
    public PublicGalleryResponse getPublishedGallery(
            @PathVariable String slug) {

        return publicGalleryService.getPublishedGallery(slug);
    }

    // GET photos of a published gallery
    @GetMapping("/{slug}/photos")
    public List<PublicPhotoResponse> getPublishedGalleryPhotos(
            @PathVariable String slug) {

        return publicGalleryService.getPublishedGalleryPhotos(slug);
    }
}