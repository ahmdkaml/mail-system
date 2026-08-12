package com.mailapp.mailsystem.dto;

import jakarta.validation.constraints.*;

public class LoginRequest {

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    public String emailAddress;

    @NotBlank(message = "Password is required")
    public String password;
}
