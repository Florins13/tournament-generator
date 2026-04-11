package com.tournament.TestUtils;

import com.tournament.user.UserRole;
import com.tournament.user.payload.CreateUserRequest;

public class UserUtils {

    public String json = """
            {
              "name": "alaska",
              "username": "alaskaUser",
              "password": "pass123",
              "email": "alaska@test.com",
              "userRole": "USER"
            }
            """;

    public CreateUserRequest mockCreateUserRequest() {
        return new CreateUserRequest("userone", "mockuser", "pass123", "mock@test.com", UserRole.USER);
    }
}
