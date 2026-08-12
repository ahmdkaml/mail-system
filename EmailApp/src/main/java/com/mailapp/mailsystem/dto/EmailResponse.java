package com.mailapp.mailsystem.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public class EmailResponse {

    private Long id;
    private String from;
    private List<String> to;
    private String subject;
    private String emailBody;
    private Integer priority;
    private List<String> attachments;
    private boolean isRead = false; // default to unread
    private LocalDateTime date; // default to current time
    private Set<Long> labels;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFrom() {
        return from;
    }
    public Set<Long> getLabels() {
        return labels;
    }

    public void setLabels(Set<Long> labels) {
        this.labels = labels;
    }
    public void setFrom(String from) {
        this.from = from;
    }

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

    public List<String> getAttachments() {
        return attachments;
    }

    public void setAttachments(List<String> attachments) {
        this.attachments = attachments;
    }

    public boolean isRead() {
        return isRead;
    }

    public void setRead(boolean read) {
        isRead = read;
    }


    public LocalDateTime getDate() {
        return date;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }
}