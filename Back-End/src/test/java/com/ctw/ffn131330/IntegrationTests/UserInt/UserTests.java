package com.ctw.ffn131330.IntegrationTests.UserInt;

import com.ctw.ffn131330.TestUtils.UserUtils;
import com.ctw.ffn131330.user.UserController;
import com.ctw.ffn131330.user.payload.UserResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser
@Transactional
public class UserTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserController userController;

    private final UserUtils userUtils = new UserUtils();

    @Test
    @DisplayName("UserController should be initialized")
    public void controllerLoads() {
        assertThat(userController).isNotNull();
    }

    @Test
    @DisplayName("Should return the correct id for a created user")
    public void itShouldReturnUserId() {
        UserResponse saved = userController.createUser(userUtils.mockCreateUserRequest()).getBody();
        assertThat(userController.getUser(saved.id()).getBody().id()).isEqualTo(saved.id());
    }

    @Test
    @DisplayName("Should return the correct name for a created user")
    public void itShouldGetUserName() {
        UserResponse saved = userController.createUser(userUtils.mockCreateUserRequest()).getBody();
        assertThat(userController.getUser(saved.id()).getBody().name()).isEqualTo("userone");
    }

    @Test
    @DisplayName("Should delete a user and return an empty list")
    public void itShouldDeleteOneUser() {
        UserResponse saved = userController.createUser(userUtils.mockCreateUserRequest()).getBody();
        userController.deleteUser(saved.id());
        assertThat(userController.listUsers().getBody()).isEmpty();
    }

    @Test
    @DisplayName("GET /api/v1/users should return an empty list when no users exist")
    public void shouldReturnEmptyList() throws Exception {
        mockMvc.perform(get("/api/v1/users").with(user("testuser")).accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    @DisplayName("POST /api/v1/users should create a user and return 201")
    public void shouldAddUserByJson() throws Exception {
        mockMvc.perform(post("/api/v1/users")
                .with(user("testuser"))
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .content(userUtils.json))
                .andDo(print())
                .andExpect(status().isCreated());
    }
}
