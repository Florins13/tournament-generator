package com.ctw.ffn131330.registration;

import com.ctw.ffn131330.user.User;
import com.ctw.ffn131330.user.UserRole;
import com.ctw.ffn131330.user.UserService;
import org.springframework.stereotype.Service;

@Service
public class RegistrationService {

    private final UserService userService;
    private final EmailValidator emailValidator;

    public RegistrationService(UserService userService, EmailValidator emailValidator) {
        this.userService = userService;
        this.emailValidator = emailValidator;
    }

    public String register(RegistrationRequest req) throws Exception {
        boolean isValidEmail = emailValidator.test(req.getEmail());
        if(!isValidEmail) throw new IllegalStateException(req.getEmail() + " is not an valid email!");
        try{
            userService.singUpUser(
                    new User(
                            req.getUserName(),
                            req.getPassword(),
                            req.getEmail(),
                            UserRole.USER));
        }
        catch (Exception e){
            throw new Exception("The registration failed.");
        }

        // TODO: add email confirmation (with token) if we want;
        return "User registered";
    }
}
