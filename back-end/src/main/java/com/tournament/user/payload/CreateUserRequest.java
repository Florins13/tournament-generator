package com.tournament.user.payload;

import com.tournament.user.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateUserRequest(
        @NotBlank String name,
        @NotBlank String username,
        @NotBlank String password,
        @Email @NotBlank String email,
        UserRole userRole
) {}
