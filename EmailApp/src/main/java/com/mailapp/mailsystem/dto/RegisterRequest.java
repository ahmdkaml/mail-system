package com.mailapp.mailsystem.dto;

import jakarta.validation.constraints.*;

public class RegisterRequest {

    @NotBlank(message = "First name is required")
    public String firstName;

    @NotBlank(message = "Last name is required")
    public String lastName;

    @Min(value = 1, message = "Age must be greater than 0")
    public Integer age;

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    public String emailAddress;

    @NotBlank(message = "Password cannot be empty")
    public String password;
}
