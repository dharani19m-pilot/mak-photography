package com.makphotography.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.WebsiteSectionRequest;
import com.makphotography.dto.WebsiteSectionResponse;
import com.makphotography.entity.WebsiteSection;
import com.makphotography.repository.WebsiteSectionRepository;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class WebsiteSectionService {

    private final WebsiteSectionRepository repository;

    public WebsiteSectionResponse create(WebsiteSectionRequest request) {
        if (repository.findBySectionKey(request.getSectionKey().trim()).isPresent()) {
            throw new IllegalArgumentException("Section key already exists");
        }

        WebsiteSection entity = new WebsiteSection();
        applyRequest(entity, request);

        return toResponse(repository.save(entity));
    }

    public WebsiteSectionResponse update(Long id, WebsiteSectionRequest request) {
        WebsiteSection entity = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Website section not found: " + id));

        repository.findBySectionKey(request.getSectionKey().trim())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Section key already exists");
                });

        applyRequest(entity, request);
        return toResponse(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<WebsiteSectionResponse> getAll() {
        return repository.findAllByOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<WebsiteSectionResponse> getVisible() {
        return repository.findByVisibleTrueOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    public void delete(Long id) {
        WebsiteSection entity = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Website section not found: " + id));

        repository.delete(entity);
    }

    private void applyRequest(
            WebsiteSection entity, WebsiteSectionRequest request) {

        entity.setSectionKey(request.getSectionKey().trim());
        entity.setHeading(request.getHeading());
        entity.setSubtitle(request.getSubtitle());
        entity.setVisible(Boolean.TRUE.equals(request.getVisible()));
        entity.setDisplayOrder(
                request.getDisplayOrder() == null ? 0 : request.getDisplayOrder());
    }

    private WebsiteSectionResponse toResponse(WebsiteSection entity) {
        WebsiteSectionResponse response = new WebsiteSectionResponse();

        response.setId(entity.getId());
        response.setSectionKey(entity.getSectionKey());
        response.setHeading(entity.getHeading());
        response.setSubtitle(entity.getSubtitle());
        response.setVisible(entity.getVisible());
        response.setDisplayOrder(entity.getDisplayOrder());

        return response;
    }
}