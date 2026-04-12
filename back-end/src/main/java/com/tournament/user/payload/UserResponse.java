package com.tournament.user.payload;

import com.tournament.user.UserRole;

public record UserResponse(Long id, String name, String username, String email, UserRole userRole) {}
