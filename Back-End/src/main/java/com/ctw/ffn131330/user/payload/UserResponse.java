package com.ctw.ffn131330.user.payload;

import com.ctw.ffn131330.user.UserRole;

public record UserResponse(Long id, String name, String username, String email, UserRole userRole) {}
