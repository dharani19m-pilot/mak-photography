package com.makphotography.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.makphotography.entity.Photo;

public interface PhotoRepository extends JpaRepository<Photo, Long> {

    List<Photo> findByGalleryIdOrderByDisplayOrderAsc(Long galleryId);

    boolean existsByPublicId(String publicId);

    long countByGalleryId(Long galleryId);

    Optional<Photo> findByIdAndGalleryId(Long id, Long galleryId);

}
