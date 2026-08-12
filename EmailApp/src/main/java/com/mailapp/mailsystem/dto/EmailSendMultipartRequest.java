package com.mailapp.mailsystem.dto;

import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public class EmailSendMultipartRequest {
    private List<String> to;

    private String subject;
    private String emailBody;
    private Integer priority;
    private List<MultipartFile> attachments;

    // getters & setters...
    public List<String> getTo() {
        return to;
    }
    public void setTo(List<String> to) {
        this.to = to;
    }
    public String getSubject() {
        return subject;
    }
    public void setSubject(String subject) {
        this.subject = subject;
    }
    public String getEmailBody() {
        return emailBody;
    }
    public void setEmailBody(String emailBody) {
        this.emailBody = emailBody;
    }
    public Integer getPriority() {
        return priority;
    }
    public void setPriority(Integer priority) {
        this.priority = priority;
    }
    public List<MultipartFile> getAttachments() {
        return attachments;
    }
    public void setAttachments(List<MultipartFile> attachments) {
        this.attachments = attachments;
    }
}
