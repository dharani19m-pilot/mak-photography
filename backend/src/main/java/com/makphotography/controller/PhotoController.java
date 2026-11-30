package com.makphotography.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.makphotography.dto.PhotoResponse;
import com.makphotography.dto.UpdatePhotoRequest;
import com.makphotography.service.PhotoService;

import jakarta.validation.Valid;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/galleries/{galleryId}/photos")
@CrossOrigin(origins = {
	    "http://localhost:5500",
	    "http://127.0.0.1:5500"
	})
public class PhotoController {

    private final PhotoService photoService;

    public PhotoController(PhotoService photoService) {
        this.photoService = photoService;
    }

    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public PhotoResponse uploadPhoto(
            @PathVariable Long galleryId,
            @RequestParam("file") MultipartFile file)
            throws IOException {

        return photoService.uploadPhoto(galleryId, file);
    }

    @PostMapping(value = "/bulk", consumes = "multipart/form-data")
	@ResponseStatus(HttpStatus.CREATED)
	public List<PhotoResponse> uploadMultiplePhotos(
	        @PathVariable Long galleryId,
	        @RequestParam("files") MultipartFile[] files)
	        throws IOException {

	    return photoService.uploadPhotos(galleryId, files);
	}

    @GetMapping
    public List<PhotoResponse> getPhotos(@PathVariable Long galleryId) {
        return photoService.getPhotosByGallery(galleryId);
    }

    @PutMapping("/{photoId}")
    public PhotoResponse updatePhoto(
            @PathVariable Long galleryId,
            @PathVariable Long photoId,
            @Valid @RequestBody UpdatePhotoRequest request) {

        return photoService.updatePhoto(galleryId, photoId, request);
    }

    @DeleteMapping("/{photoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePhoto(
            @PathVariable Long galleryId,
            @PathVariable Long photoId) throws IOException {

        photoService.deletePhoto(galleryId, photoId);
    }

}
