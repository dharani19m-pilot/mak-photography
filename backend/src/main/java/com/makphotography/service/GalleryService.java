package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.CreateGalleryRequest;
import com.makphotography.dto.GalleryResponse;
import com.makphotography.dto.UpdateGalleryRequest;
import com.makphotography.entity.Gallery;
import com.makphotography.entity.Photo;
import com.makphotography.exception.ResourceNotFoundException;
import com.makphotography.repository.GalleryRepository;
import com.makphotography.repository.PhotoRepository;

@Service
@Transactional
public class GalleryService {

    private final GalleryRepository galleryRepository;
    private final PhotoRepository photoRepository;

    public GalleryService(
            GalleryRepository galleryRepository,
            PhotoRepository photoRepository) {
        this.galleryRepository = galleryRepository;
        this.photoRepository = photoRepository;
    }

    public GalleryResponse createGallery(CreateGalleryRequest request) {

        if (galleryRepository.existsBySlug(request.slug())) {
            throw new IllegalArgumentException(
                "Gallery slug already exists"
            );
        }

        Gallery gallery = new Gallery();

        gallery.setTitle(request.title());
        gallery.setSlug(request.slug());
        gallery.setDescription(request.description());
        gallery.setCategory(request.category());
        gallery.setCoverImageUrl(request.coverImageUrl());

        gallery.setPublished(
            Boolean.TRUE.equals(request.published())
        );

        gallery.setDisplayOrder(
            request.displayOrder() != null
                ? request.displayOrder()
                : 0
        );

        return mapToResponse(galleryRepository.save(gallery));
    }

    @Transactional(readOnly = true)
    public List<GalleryResponse> getAllGalleries() {

        return galleryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public GalleryResponse getGalleryById(Long id) {

        Gallery gallery = galleryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gallery not found"));

        return mapToResponse(gallery);
    }

    public void deleteGallery(Long id) {

        Gallery gallery = galleryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gallery not found"));

        galleryRepository.delete(gallery);
    }

    private GalleryResponse mapToResponse(Gallery gallery) {

        return new GalleryResponse(
            gallery.getId(),
            gallery.getTitle(),
            gallery.getSlug(),
            gallery.getDescription(),
            gallery.getCategory(),
            gallery.getCoverImageUrl(),
            gallery.isPublished(),
            gallery.getDisplayOrder(),
            gallery.getCreatedAt(),
            gallery.getUpdatedAt()
        );
    }

    public GalleryResponse updateGallery(Long id, UpdateGalleryRequest request) {

        Gallery gallery = galleryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Gallery not found: " + id));

        // Update editable fields only
        gallery.setTitle(request.title());
        gallery.setSlug(request.slug());
        gallery.setDescription(request.description());
        gallery.setCategory(request.category());
        gallery.setDisplayOrder(request.displayOrder());


        Gallery updatedGallery = galleryRepository.save(gallery);

        return mapToResponse(updatedGallery);
    }

    @Transactional
    public GalleryResponse setCoverPhoto(
            Long galleryId,
            Long photoId) {

        Gallery gallery = galleryRepository.findById(galleryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Gallery not found: " + galleryId));

        Photo photo = photoRepository.findByIdAndGalleryId(
                photoId, galleryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Photo not found in this gallery: " + photoId));

        gallery.setCoverImageUrl(photo.getSecureUrl());

        Gallery updatedGallery = galleryRepository.save(gallery);

        return mapToResponse(updatedGallery);
    }

    @Transactional
    public GalleryResponse updatePublicationStatus(
            Long galleryId,
            boolean published) {

        Gallery gallery = galleryRepository.findById(galleryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Gallery not found: " + galleryId));

        if (published && (gallery.getCoverImageUrl() == null
                || gallery.getCoverImageUrl().isBlank())) {
            throw new IllegalStateException(
                    "A gallery must have a cover photo before publishing");
        }

        gallery.setPublished(published);

        Gallery updatedGallery = galleryRepository.save(gallery);

        return mapToResponse(updatedGallery);
    }

}
