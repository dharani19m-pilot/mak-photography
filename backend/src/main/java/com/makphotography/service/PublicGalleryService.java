package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.PublicGalleryResponse;
import com.makphotography.dto.PublicPhotoResponse;
import com.makphotography.entity.Gallery;
import com.makphotography.entity.Photo;
import com.makphotography.exception.ResourceNotFoundException;
import com.makphotography.repository.GalleryRepository;
import com.makphotography.repository.PhotoRepository;

@Service
@Transactional(readOnly = true)
public class PublicGalleryService {

    private final GalleryRepository galleryRepository;
    private final PhotoRepository photoRepository;

    public PublicGalleryService(
            GalleryRepository galleryRepository,
            PhotoRepository photoRepository) {
        this.galleryRepository = galleryRepository;
        this.photoRepository = photoRepository;
    }

    // 1. Get all published galleries
    public List<PublicGalleryResponse> getPublishedGalleries() {

        return galleryRepository
                .findByPublishedTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::mapToGalleryResponse)
                .toList();
    }

    // 2. Get one published gallery by slug
    public PublicGalleryResponse getPublishedGallery(String slug) {

        Gallery gallery = galleryRepository
                .findBySlugAndPublishedTrue(slug)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Published gallery not found: " + slug));

        return mapToGalleryResponse(gallery);
    }

    // 3. Get photos belonging to a published gallery
    public List<PublicPhotoResponse> getPublishedGalleryPhotos(String slug) {

        Gallery gallery = galleryRepository
                .findBySlugAndPublishedTrue(slug)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Published gallery not found: " + slug));

        return photoRepository
                .findByGalleryIdOrderByDisplayOrderAsc(gallery.getId())
                .stream()
                .map(this::mapToPhotoResponse)
                .toList();
    }

    private PublicGalleryResponse mapToGalleryResponse(Gallery gallery) {

        return new PublicGalleryResponse(
                gallery.getId(),
                gallery.getTitle(),
                gallery.getSlug(),
                gallery.getDescription(),
                gallery.getCategory(),
                gallery.getCoverImageUrl(),
                gallery.getDisplayOrder()
        );
    }

    private PublicPhotoResponse mapToPhotoResponse(Photo photo) {

        return new PublicPhotoResponse(
                photo.getId(),
                photo.getSecureUrl(),
                photo.getCaption(),
                photo.getAltText(),
                photo.getDisplayOrder()
        );
    }
}