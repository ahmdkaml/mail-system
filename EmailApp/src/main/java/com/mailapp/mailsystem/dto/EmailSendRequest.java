package com.mailapp.mailsystem.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

public class EmailSendRequest {

    @NotBlank
    private String from;
    @NotEmpty
    private List<String> to;      // receiver emails
    @NotBlank
    private String subject;
    @NotBlank
    private String emailBody;
    private Integer priority = 1;
    private List<String> attachments = List.of();
    public List<String> getTo() {
        return to;
    }
    public String getFrom() {
        return from;
    }
    public String getSubject() {
        return subject;
    }
    public String getEmailBody() {
        return emailBody;
    }
    public Integer getPriority() {
        return priority;
    }
    public List<String> getAttachments() {
        return attachments;
    }
    

    // getters & setters...
}