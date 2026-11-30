package com.makphotography.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.makphotography.dto.CreateGalleryRequest;
import com.makphotography.dto.GalleryResponse;
import com.makphotography.dto.SetGalleryCoverRequest;
import com.makphotography.dto.SetGalleryPublicationRequest;
import com.makphotography.dto.UpdateGalleryRequest;
import com.makphotography.service.GalleryService;

@RestController
@RequestMapping("/api/galleries")
@CrossOrigin(origins = {
	    "http://localhost:5500",
	    "http://127.0.0.1:5500"
	})
public class GalleryController {

    private final GalleryService galleryService;

    public GalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GalleryResponse createGallery(
            @Valid @RequestBody CreateGalleryRequest request) {

        return galleryService.createGallery(request);
    }

    @GetMapping
    public List<GalleryResponse> getAllGalleries() {
        return galleryService.getAllGalleries();
    }

    @GetMapping("/{id}")
    public GalleryResponse getGalleryById(@PathVariable Long id) {
        return galleryService.getGalleryById(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGallery(@PathVariable Long id) {
        galleryService.deleteGallery(id);
    }

    @PutMapping("/{id}")
    public GalleryResponse updateGallery(@PathVariable Long id, @Valid @RequestBody UpdateGalleryRequest request) {
        return galleryService.updateGallery(id, request);
    }

    @PatchMapping("/{galleryId}/cover")
    public ResponseEntity<GalleryResponse> setCoverPhoto(@PathVariable Long galleryId, @Valid @RequestBody SetGalleryCoverRequest request) {

        GalleryResponse response = galleryService.setCoverPhoto(
                galleryId,
                request.photoId());

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{galleryId}/publication")
    public ResponseEntity<GalleryResponse> updatePublicationStatus(@PathVariable Long galleryId, @Valid @RequestBody SetGalleryPublicationRequest request) {

        GalleryResponse response = galleryService.updatePublicationStatus(
                galleryId,
                request.published());

        return ResponseEntity.ok(response);
    }
}
