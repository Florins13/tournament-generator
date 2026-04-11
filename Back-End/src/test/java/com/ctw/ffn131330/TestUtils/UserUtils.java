package com.ctw.ffn131330.TestUtils;

import com.ctw.ffn131330.user.UserRole;
import com.ctw.ffn131330.user.payload.CreateUserRequest;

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
