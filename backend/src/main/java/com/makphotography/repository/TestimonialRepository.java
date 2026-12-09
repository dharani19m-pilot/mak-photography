package com.makphotography.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.makphotography.entity.Testimonial;

public interface TestimonialRepository extends JpaRepository<Testimonial, Long> {

    List<Testimonial> findAllByOrderByDisplayOrderAsc();

    List<Testimonial> findByPublishedTrueOrderByDisplayOrderAsc();
}