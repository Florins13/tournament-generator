package com.ctw.ffn131330.TestUtils;

import com.ctw.ffn131330.user.User;
import com.ctw.ffn131330.user.UserRole;

public class UserUtils {

    public String json = "{\n" +
            "\"name\": \"alaska\",\n" +
            "\"userName\": \"alaskaUser\",\n" +
            "\"password\": \"pass123\",\n" +
            "\"email\": \"alaska@test.com\"\n" +
            "}";

    public User mockUser(){
        User userOne = new User("mockuser", "pass123", "mock@test.com", UserRole.USER);
        userOne.setName("userone");
        return userOne;
    }
}
