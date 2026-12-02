package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.TestimonialRequest;
import com.makphotography.dto.TestimonialResponse;
import com.makphotography.entity.Testimonial;
import com.makphotography.repository.TestimonialRepository;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TestimonialService {

    private final TestimonialRepository repository;

    public TestimonialResponse create(TestimonialRequest request) {
        Testimonial entity = new Testimonial();
        applyRequest(entity, request);
        return toResponse(repository.save(entity));
    }

    public TestimonialResponse update(Long id, TestimonialRequest request) {
        Testimonial entity = getEntity(id);
        applyRequest(entity, request);
        return toResponse(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<TestimonialResponse> getAll() {
        return repository.findAllByOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<TestimonialResponse> getPublished() {
        return repository.findByPublishedTrueOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private Testimonial getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Testimonial not found: " + id));
    }

    private void applyRequest(Testimonial entity, TestimonialRequest request) {
        entity.setClientName(request.getClientName().trim());
        entity.setEventType(request.getEventType());
        entity.setReview(request.getReview().trim());
        entity.setRating(request.getRating() == null ? 5 : request.getRating());
        entity.setPublished(Boolean.TRUE.equals(request.getPublished()));
        entity.setDisplayOrder(
                request.getDisplayOrder() == null ? 0 : request.getDisplayOrder());
    }

    private TestimonialResponse toResponse(Testimonial entity) {
        TestimonialResponse response = new TestimonialResponse();

        response.setId(entity.getId());
        response.setClientName(entity.getClientName());
        response.setEventType(entity.getEventType());
        response.setReview(entity.getReview());
        response.setRating(entity.getRating());
        response.setPublished(entity.getPublished());
        response.setDisplayOrder(entity.getDisplayOrder());

        return response;
    }
}