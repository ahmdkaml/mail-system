package com.mailapp.mailsystem.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "emails")
public class Email_msgs {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne
    @JoinColumn(name = "sender_id")
    private User sender;

    @ManyToMany
    @JoinTable(name = "email_receivers", joinColumns = @JoinColumn(name = "email_id"), inverseJoinColumns = @JoinColumn(name = "receiver_id"))
    private List<User> receivers = new ArrayList<>();

    // reverse link to EmailLabel (optional but recommended)
    @OneToMany(mappedBy = "email", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EmailLabel> emailLabels = new ArrayList<>();

    // core email fields
    private String subject;
    private String type = "draft";
    @Column(columnDefinition = "TEXT")
    private String body;

    @ElementCollection
    private List<String> attachments = new ArrayList<>();

    private Integer priority;
    private LocalDateTime date;

    public Email_msgs() {
    }

    public static class Builder {
        private User sender;
        private List<User> receivers;
        private String subject;
        private String body;
        private Integer priority;
        private String type;
        private LocalDateTime date;
        private List<String> attachments;

        public Builder sender(User sender) {
            this.sender = sender;
            return this;
        }

        public Builder receivers(List<User> receivers) {
            this.receivers = receivers;
            return this;
        }

        public Builder subject(String subject) {
            this.subject = subject;
            return this;
        }

        public Builder body(String body) {
            this.body = body;
            return this;
        }

        public Builder priority(Integer priority) {
            this.priority = priority;
            return this;
        }

        public Builder date(LocalDateTime date) {
            this.date = date;
            return this;
        }

        public Builder type(String type) {
            this.type = type;
            return this;
        }

        public Builder attachments(List<String> attachments) {
            if (attachments == null)
                attachments = new ArrayList<>();
            this.attachments = attachments;
            return this;
        }

        public Email_msgs build() {
            Email_msgs e = new Email_msgs();
            e.setSender(sender);
            e.setReceivers(receivers);
            e.setSubject(subject);
            e.setBody(body);
            e.setPriority(priority);
            e.setType(type);
            e.setAttachments(attachments);
            e.setDate(date);
            return e;
        }
    }

    public static Builder builder() {
        return new Builder();
    }

    // ---------- Getters/Setters ----------

    public Long getId() {
        return id;
    }

    public User getSender() {
        return sender;
    }

    public List<User> getReceivers() {
        return receivers;
    }

    public List<EmailLabel> getEmailLabels() {
        return emailLabels;
    }

    public String getSubject() {
        return subject;
    }

    public String getBody() {
        return body;
    }

    public List<String> getAttachments() {
        return attachments;
    }

    public String getType() {
        return type;
    }

    public Integer getPriority() {
        return priority;
    }

    public LocalDateTime getDate() {
        return date;
    }

    public void setPriority(Integer priority) {
        this.priority = priority;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    public void setAttachments(List<String> attachments) {
        this.attachments = attachments;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public void setSender(User sender) {
        this.sender = sender;
    }

    public void setReceivers(List<User> receivers) {
        this.receivers = receivers;
    }

    public void setType(String type) {
        this.type = type;
    }
}
