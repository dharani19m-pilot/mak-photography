package com.makphotography.service;

import java.util.List;

import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.makphotography.dto.PhotographyServiceRequest;
import com.makphotography.dto.PhotographyServiceResponse;
import com.makphotography.entity.PhotographyService;
import com.makphotography.repository.PhotographyServiceRepository;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import java.io.IOException;
import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

@Service
@RequiredArgsConstructor
@Transactional
public class PhotographyServiceManager {

    private final PhotographyServiceRepository repository;
    private final Cloudinary cloudinary;
    private final ImageOptimizationService imageOptimizationService;

    public PhotographyServiceResponse create(PhotographyServiceRequest request) {
        if (repository.existsBySlug(request.getSlug())) {
            throw new IllegalArgumentException("A service with this slug already exists");
        }

        PhotographyService entity = new PhotographyService();
        applyRequest(entity, request);

        return toResponse(repository.save(entity));
    }

    public PhotographyServiceResponse update(Long id, PhotographyServiceRequest request) {
        PhotographyService entity = getEntity(id);

        if (repository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new IllegalArgumentException("A service with this slug already exists");
        }

        applyRequest(entity, request);
        return toResponse(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<PhotographyServiceResponse> getAll() {
        return repository.findAllByOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PhotographyServiceResponse> getPublished() {
        return repository.findByPublishedTrueOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private PhotographyService getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Photography service not found: " + id));
    }

    private void applyRequest(
            PhotographyService entity, PhotographyServiceRequest request) {

        entity.setName(request.getName().trim());
        entity.setSlug(request.getSlug().trim().toLowerCase());
        entity.setDescription(request.getDescription());
        entity.setCategory(request.getCategory());
        entity.setPublished(Boolean.TRUE.equals(request.getPublished()));
        entity.setDisplayOrder(
                request.getDisplayOrder() == null ? 0 : request.getDisplayOrder());
    }

    private PhotographyServiceResponse toResponse(PhotographyService entity) {
        PhotographyServiceResponse response = new PhotographyServiceResponse();

        response.setId(entity.getId());
        response.setName(entity.getName());
        response.setSlug(entity.getSlug());
        response.setDescription(entity.getDescription());
        response.setCategory(entity.getCategory());
        response.setPublished(entity.getPublished());
        response.setDisplayOrder(entity.getDisplayOrder());

        return response;
    }

    @SuppressWarnings("unchecked")
    public PhotographyServiceResponse uploadServiceImage(
            Long id, MultipartFile file) throws IOException {

        PhotographyService entity = getEntity(id);

        byte[] optimizedImage = imageOptimizationService.optimize(file);

        Map<String, String> uploadResult = cloudinary.uploader().upload(
            optimizedImage,
            ObjectUtils.asMap(
                "folder", "mak-photography/services",
                "resource_type", "image",
                "format", "jpg"
            )
        );

//        entity.setImageUrl((String) uploadResult.get("secure_url"));

        return toResponse(repository.save(entity));
    }
    

}