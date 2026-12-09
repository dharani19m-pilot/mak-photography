package com.makphotography.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.makphotography.dto.*;
import com.makphotography.service.PhotographyServiceManager;
import com.makphotography.service.TestimonialService;
import com.makphotography.service.WebsiteSectionService;
import com.makphotography.service.WebsiteSettingService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicWebsiteContentController {

    private final PhotographyServiceManager photographyService;
    private final TestimonialService testimonialService;
    private final WebsiteSectionService sectionService;
    private final WebsiteSettingService settingService;

    @GetMapping("/services")
    public ResponseEntity<List<PhotographyServiceResponse>> getPublishedServices() {
        return ResponseEntity.ok(photographyService.getPublished());
    }

    @GetMapping("/testimonials")
    public ResponseEntity<List<TestimonialResponse>> getPublishedTestimonials() {
        return ResponseEntity.ok(testimonialService.getPublished());
    }

    @GetMapping("/website-sections")
    public ResponseEntity<List<WebsiteSectionResponse>> getVisibleSections() {
        return ResponseEntity.ok(sectionService.getVisible());
    }

    @GetMapping("/website-settings")
    public ResponseEntity<List<WebsiteSettingResponse>> getWebsiteSettings() {
        return ResponseEntity.ok(settingService.getPublicSettings());
    }

    // One endpoint to retrieve all public website content
    @GetMapping("/website-content")
    public ResponseEntity<Map<String, Object>> getWebsiteContent() {

        Map<String, Object> content = new LinkedHashMap<>();

        content.put("services", photographyService.getPublished());
        content.put("testimonials", testimonialService.getPublished());
        content.put("sections", sectionService.getVisible());
        content.put("settings", settingService.getPublicSettings());

        return ResponseEntity.ok(content);
    }
}