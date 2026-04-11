package com.ctw.ffn131330.login;

import com.ctw.ffn131330.user.UserService;
import com.ctw.ffn131330.utils.UserAuthDetails;
import org.springframework.stereotype.Service;

@Service
public class LoginService {

    private final UserService userService;

    public LoginService(UserService userService) {
        this.userService = userService;
    }

    public UserAuthDetails getUserFromLogin(Login login, String token) throws Exception {
          return userService.getAuthenticatedUser(login,token);
    }
}
