package com.makphotography.security;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

import com.makphotography.entity.AdminUser;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final JwtEncoder jwtEncoder;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    public String generateToken(AdminUser admin) {

        Instant now = Instant.now();
        Instant expiresAt = now.plus(
                expirationMs, ChronoUnit.MILLIS
        );

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("mak-photography")
                .issuedAt(now)
                .expiresAt(expiresAt)
                .subject(admin.getUsername())
                .claim("role", admin.getRole())
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256)
                .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }
}
