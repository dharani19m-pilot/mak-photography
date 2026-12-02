package com.makphotography.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.makphotography.entity.AdminUser;
import com.makphotography.repository.AdminUserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUser createAdmin(String username, String rawPassword) {

        if (adminUserRepository.existsByUsername(username)) {
            throw new IllegalArgumentException(
                "Administrator username already exists"
            );
        }

        AdminUser admin = new AdminUser();
        admin.setUsername(username);
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setRole("ADMIN");
        admin.setEnabled(true);

        return adminUserRepository.save(admin);
    }
}
