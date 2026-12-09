package com.makphotography.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.makphotography.dto.*;
import com.makphotography.service.PhotographyServiceManager;
import com.makphotography.service.TestimonialService;
import com.makphotography.service.WebsiteSectionService;
import com.makphotography.service.WebsiteSettingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import java.io.IOException;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminWebsiteContentController {

    private final PhotographyServiceManager photographyService;
    private final TestimonialService testimonialService;
    private final WebsiteSectionService sectionService;
    private final WebsiteSettingService settingService;

    // ---------------- PHOTOGRAPHY SERVICES ----------------

    @GetMapping("/services")
    public ResponseEntity<List<PhotographyServiceResponse>> getAllServices() {
        return ResponseEntity.ok(photographyService.getAll());
    }

    @PostMapping("/services")
    public ResponseEntity<PhotographyServiceResponse> createService(
            @Valid @RequestBody PhotographyServiceRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(photographyService.create(request));
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<PhotographyServiceResponse> updateService(
            @PathVariable Long id,
            @Valid @RequestBody PhotographyServiceRequest request) {

        return ResponseEntity.ok(photographyService.update(id, request));
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        photographyService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- TESTIMONIALS ----------------

    @GetMapping("/testimonials")
    public ResponseEntity<List<TestimonialResponse>> getAllTestimonials() {
        return ResponseEntity.ok(testimonialService.getAll());
    }

    @PostMapping("/testimonials")
    public ResponseEntity<TestimonialResponse> createTestimonial(
            @Valid @RequestBody TestimonialRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(testimonialService.create(request));
    }

    @PutMapping("/testimonials/{id}")
    public ResponseEntity<TestimonialResponse> updateTestimonial(
            @PathVariable Long id,
            @Valid @RequestBody TestimonialRequest request) {

        return ResponseEntity.ok(testimonialService.update(id, request));
    }

    @DeleteMapping("/testimonials/{id}")
    public ResponseEntity<Void> deleteTestimonial(@PathVariable Long id) {
        testimonialService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- WEBSITE SECTIONS ----------------

    @GetMapping("/website-sections")
    public ResponseEntity<List<WebsiteSectionResponse>> getAllSections() {
        return ResponseEntity.ok(sectionService.getAll());
    }

    @PostMapping("/website-sections")
    public ResponseEntity<WebsiteSectionResponse> createSection(
            @Valid @RequestBody WebsiteSectionRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(sectionService.create(request));
    }

    @PutMapping("/website-sections/{id}")
    public ResponseEntity<WebsiteSectionResponse> updateSection(
            @PathVariable Long id,
            @Valid @RequestBody WebsiteSectionRequest request) {

        return ResponseEntity.ok(sectionService.update(id, request));
    }

    @DeleteMapping("/website-sections/{id}")
    public ResponseEntity<Void> deleteSection(@PathVariable Long id) {
        sectionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ---------------- WEBSITE SETTINGS ----------------

    @GetMapping("/website-settings")
    public ResponseEntity<List<WebsiteSettingResponse>> getAllSettings() {
        return ResponseEntity.ok(settingService.getAll());
    }

    @PutMapping("/website-settings")
    public ResponseEntity<WebsiteSettingResponse> saveSetting(
            @Valid @RequestBody WebsiteSettingRequest request) {

        return ResponseEntity.ok(settingService.save(request));
    }
    
    @PostMapping(
	    value = "/services/{id}/image",
	    consumes = MediaType.MULTIPART_FORM_DATA_VALUE
	)
	public ResponseEntity<PhotographyServiceResponse> uploadServiceImage(
	        @PathVariable Long id,
	        @RequestParam("file") MultipartFile file) throws IOException {

	    return ResponseEntity.ok(
	        photographyService.uploadServiceImage(id, file)
	    );
	}
}