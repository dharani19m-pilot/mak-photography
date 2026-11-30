package com.makphotography.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.makphotography.dto.AdminGalleryResponse;
import com.makphotography.service.AdminGalleryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/galleries")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
})
public class AdminGalleryController {

    private final AdminGalleryService adminGalleryService;

    @GetMapping
    public List<AdminGalleryResponse> getAllGalleries() {
        return adminGalleryService.getAllGalleries();
    }
}