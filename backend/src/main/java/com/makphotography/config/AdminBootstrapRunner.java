package com.makphotography.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.makphotography.repository.AdminUserRepository;
import com.makphotography.service.AdminUserService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements ApplicationRunner {

    private final AdminUserService adminUserService;
    private final AdminUserRepository adminUserRepository;

    @Value("${app.admin.first.username:}")
    private String firstUsername;

    @Value("${app.admin.first.password:}")
    private String firstPassword;

    @Value("${app.admin.second.username:}")
    private String secondUsername;

    @Value("${app.admin.second.password:}")
    private String secondPassword;

    @Override
    public void run(ApplicationArguments args) {

        boolean noCredentials =
                blank(firstUsername) && blank(firstPassword)
                && blank(secondUsername) && blank(secondPassword);

        if (noCredentials) {
            return;
        }

        if (blank(firstUsername) || blank(firstPassword)
                || blank(secondUsername) || blank(secondPassword)) {
            throw new IllegalStateException(
                    "All four administrator bootstrap variables must be supplied."
            );
        }

        if (firstUsername.equalsIgnoreCase(secondUsername)) {
            throw new IllegalStateException(
                    "The two administrator usernames must be different."
            );
        }

        validatePassword(firstPassword);
        validatePassword(secondPassword);

        createIfMissing(firstUsername, firstPassword);
        createIfMissing(secondUsername, secondPassword);
    }

    private void createIfMissing(String username, String password) {

        if (!adminUserRepository.existsByUsername(username)) {
            adminUserService.createAdmin(username, password);
        }
    }

    private void validatePassword(String password) {
        if (password.length() < 8 || password.length() > 128) {
            throw new IllegalStateException(
                    "Administrator passwords must be 12 to 128 characters."
            );
        }
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
