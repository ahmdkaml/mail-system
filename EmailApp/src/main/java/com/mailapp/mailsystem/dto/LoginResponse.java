package com.mailapp.mailsystem.dto;

public class LoginResponse {
    public Long userId;
    public String firstName;
    public String lastName;
    public String emailAddress;

    public LoginResponse(Long userId, String firstName, String lastName, String emailAddress) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.emailAddress = emailAddress;
    }
}
