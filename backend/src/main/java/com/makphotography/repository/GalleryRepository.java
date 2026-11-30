package com.makphotography.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.makphotography.entity.Gallery;

public interface GalleryRepository extends JpaRepository<Gallery, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    Optional<Gallery> findBySlugAndPublishedTrue(String slug);

    List<Gallery> findByPublishedTrueOrderByDisplayOrderAsc();

    List<Gallery> findAllByOrderByDisplayOrderAsc();

}
