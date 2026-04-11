package com.ctw.ffn131330.IntegrationTests.UserInt;

import com.ctw.ffn131330.TestUtils.UserUtils;
import com.ctw.ffn131330.user.User;
import com.ctw.ffn131330.user.UserController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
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
    public void saveUser(){
        assertThat(userController).isNotNull();
    }

    @Test
    public void itShouldReturnUserId(){
        User saved = this.userController.saveUser(userUtils.mockUser());
        assertThat(this.userController.getUserById(saved.getId()).getId()).isEqualTo(saved.getId());
    }

    @Test
    public void itShouldGetUserName(){
        User saved = this.userController.saveUser(userUtils.mockUser());
        assertThat(this.userController.getUserById(saved.getId()).getName()).isEqualTo("userone");
    }

    @Test
    public void itShouldDeleteOneUser(){
        User saved = this.userController.saveUser(userUtils.mockUser());
        this.userController.deleteUserById(saved.getId());
        assertThat(this.userController.getAllUsers()).isEmpty();
    }

    @Test
    public void shouldReturnDefaultMessage() throws Exception {
        this.mockMvc.perform(get("/user").with(user("testuser"))).andDo(print()).andExpect(status().isOk())
                .andExpect(content().string(containsString("Welcome to Side project!")));
    }

    @Test
    public void shouldReturnEmptyList() throws Exception {
        this.mockMvc.perform(get("/user/getAll").with(user("testuser")).accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
    }

    @Test
    public void shouldAddUserByJson() throws Exception {
        this.mockMvc.perform(post("/user/save")
                .with(user("testuser"))
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .content(userUtils.json))
                .andExpect(status().isOk());
    }

}
