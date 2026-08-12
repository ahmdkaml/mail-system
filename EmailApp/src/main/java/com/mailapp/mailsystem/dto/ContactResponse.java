package com.mailapp.mailsystem.dto;
import java.util.List;

public class ContactResponse {
    public Long id;
    public String name;
    public List<String> emails;

    public ContactResponse(Long id, String name, List<String> emails) {
        this.id = id;
        this.name = name;
        this.emails = emails;
    }
}
