package com.makphotography.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

import com.makphotography.dto.LoginRequest;
import com.makphotography.dto.LoginResponse;
import com.makphotography.entity.AdminUser;
import com.makphotography.repository.AdminUserRepository;
import com.makphotography.security.JwtService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final AuthenticationManager authenticationManager;
    private final AdminUserRepository adminUserRepository;
    private final JwtService jwtService;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    public LoginResponse login(LoginRequest request) {

        var authenticationToken =
                new UsernamePasswordAuthenticationToken(
                        request.username(),
                        request.password()
                );

        authenticationManager.authenticate(authenticationToken);

        AdminUser admin = adminUserRepository
                .findByUsername(request.username())
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Authenticated administrator not found"
                        )
                );

        String accessToken = jwtService.generateToken(admin);

        return new LoginResponse(
                accessToken,
                "Bearer",
                expirationMs / 1000
        );
    }
}
