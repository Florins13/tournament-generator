package com.tournament.login;

import com.tournament.user.UserService;
import com.tournament.utils.UserAuthDetails;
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
