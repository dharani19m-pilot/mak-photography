package com.makphotography.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.makphotography.dto.PhotoResponse;
import com.makphotography.dto.UpdatePhotoRequest;
import com.makphotography.entity.Gallery;
import com.makphotography.entity.Photo;
import com.makphotography.repository.GalleryRepository;
import com.makphotography.repository.PhotoRepository;
import com.makphotography.exception.ResourceNotFoundException;

@Service
public class PhotoService {

    private static final long MAX_FILE_SIZE = 60L * 1024 * 1024;


    private final Cloudinary cloudinary;
    private final GalleryRepository galleryRepository;
    private final PhotoRepository photoRepository;
    private final ImageOptimizationService imageOptimizationService;

    public PhotoService(
            Cloudinary cloudinary,
            GalleryRepository galleryRepository,
            PhotoRepository photoRepository,
            ImageOptimizationService imageOptimizationService) {

        this.cloudinary = cloudinary;
        this.galleryRepository = galleryRepository;
        this.photoRepository = photoRepository;
        this.imageOptimizationService = imageOptimizationService;
    }

    @SuppressWarnings("unchecked")
    @Transactional
    public PhotoResponse uploadPhoto(
            Long galleryId,
            MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Photo is required");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.startsWith("image/")) {
            throw new IllegalArgumentException(
                "Only image files are allowed");
        }

        Gallery gallery = galleryRepository.findById(galleryId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Gallery not found"));

        byte[] optimizedImage = imageOptimizationService.optimize(file);

        Map<String, String>  uploadResult = cloudinary.uploader().upload(
            optimizedImage,
            ObjectUtils.asMap(
                "folder", "mak-photography/galleries/" + galleryId,
                "resource_type", "image",
                "format", "jpg"
            )
        );

        Photo photo = new Photo();

        photo.setGallery(gallery);
        photo.setPublicId((String) uploadResult.get("public_id"));
        photo.setSecureUrl((String) uploadResult.get("secure_url"));
        photo.setOriginalFilename(file.getOriginalFilename());
        photo.setDisplayOrder(0);

        Photo savedPhoto = photoRepository.save(photo);

        return new PhotoResponse(
            savedPhoto.getId(),
            galleryId,
            savedPhoto.getPublicId(),
            savedPhoto.getSecureUrl(),
            savedPhoto.getOriginalFilename(),
            savedPhoto.getCaption(),
            savedPhoto.getAltText(),
            savedPhoto.getDisplayOrder(),
            savedPhoto.getCreatedAt()
        );
    }

    @Transactional
    public List<PhotoResponse> uploadPhotos(
            Long galleryId,
            MultipartFile[] files) throws IOException {

        if (files == null || files.length == 0) {
            throw new IllegalArgumentException(
                "At least one photo is required");
        }

        if (files.length > 20) {
            throw new IllegalArgumentException(
                "Maximum 20 photos allowed per request");
        }

        // Validate all files before uploading any of them.
        for (MultipartFile file : files) {
            validateImage(file);
        }

        List<PhotoResponse> uploadedPhotos = new ArrayList<>();

        for (MultipartFile file : files) {
            uploadedPhotos.add(uploadPhoto(galleryId, file));
        }

        return uploadedPhotos;
    }

    private void validateImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                "Empty image file is not allowed");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                "Each image must be 60 MB or smaller");
        }

        String contentType = file.getContentType();

        List<String> allowedTypes = Arrays.asList(
            "image/jpeg",
            "image/png",
            "image/webp"
        );

        if (contentType == null ||
                !allowedTypes.contains(contentType)) {
            throw new IllegalArgumentException(
                "Only JPEG, PNG and WEBP images are allowed");
        }
    }

    @Transactional(readOnly = true)
    public List<PhotoResponse> getPhotosByGallery(Long galleryId) {

        if (!galleryRepository.existsById(galleryId)) {
            throw new ResourceNotFoundException(
                "Gallery not found");
        }

        return photoRepository
                .findByGalleryIdOrderByDisplayOrderAsc(galleryId)
                .stream()
                .map(photo -> new PhotoResponse(
                    photo.getId(),
                    galleryId,
                    photo.getPublicId(),
                    photo.getSecureUrl(),
                    photo.getOriginalFilename(),
                    photo.getCaption(),
                    photo.getAltText(),
                    photo.getDisplayOrder(),
                    photo.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public PhotoResponse updatePhoto(Long galleryId, Long photoId, UpdatePhotoRequest request) {

        Photo photo = photoRepository
                .findByIdAndGalleryId(photoId, galleryId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));

        if (request.caption() != null) {
            photo.setCaption(request.caption());
        }

        if (request.altText() != null) {
            photo.setAltText(request.altText());
        }

        if (request.displayOrder() != null) {
            photo.setDisplayOrder(request.displayOrder());
        }

        Photo savedPhoto = photoRepository.save(photo);

        return new PhotoResponse(
            savedPhoto.getId(),
            savedPhoto.getGallery().getId(),
            savedPhoto.getPublicId(),
            savedPhoto.getSecureUrl(),
            savedPhoto.getOriginalFilename(),
            savedPhoto.getCaption(),
            savedPhoto.getAltText(),
            savedPhoto.getDisplayOrder(),
            savedPhoto.getCreatedAt()
        );
    }

    @SuppressWarnings("unchecked")
    @Transactional
    public void deletePhoto(Long galleryId, Long photoId) throws IOException {

        Photo photo = photoRepository
                .findByIdAndGalleryId(photoId, galleryId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Photo not found"));

        Map<String, String> result = cloudinary.uploader().destroy(
            photo.getPublicId(),
            ObjectUtils.asMap("invalidate", true)
        );

        String status = String.valueOf(result.get("result"));

        if (!"ok".equals(status) && !"not found".equals(status)) {
            throw new IllegalStateException(
                "Unable to delete photo from Cloudinary");
        }

        photoRepository.delete(photo);
    }

}
