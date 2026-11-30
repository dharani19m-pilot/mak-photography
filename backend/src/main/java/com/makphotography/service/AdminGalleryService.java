package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.makphotography.dto.AdminGalleryResponse;
import com.makphotography.entity.Gallery;
import com.makphotography.repository.GalleryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminGalleryService {

    private final GalleryRepository galleryRepository;

    public List<AdminGalleryResponse> getAllGalleries() {

        List<Gallery> galleries =
                galleryRepository.findAllByOrderByDisplayOrderAsc();

        return galleries.stream()
                .map(gallery -> new AdminGalleryResponse(
                        gallery.getId(),
                        gallery.getTitle(),
                        gallery.getSlug(),
                        gallery.getDescription(),
                        gallery.getCategory(),
                        gallery.getCoverImageUrl(),
                        gallery.isPublished(),
                        gallery.getDisplayOrder()
                ))
                .toList();
    }
}