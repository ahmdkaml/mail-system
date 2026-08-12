package com.mailapp.mailsystem.dto;


public class EmailDraftRequest {
    public String subject;
    public String emailBody;
    public Integer priority;


    // getters & setters...
    public String getSubject() {
        return subject;
    }

    public String getEmailBody() {
        return emailBody;
    }

    public Integer getPriority() {
        return priority;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public void setEmailBody(String emailBody) {
        this.emailBody = emailBody;
    }

    public void setPriority(Integer priority) {
        this.priority = priority;
    }
}