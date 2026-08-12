package com.mailapp.mailsystem.model;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "email_label_map")
public class EmailLabel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "email_id")
    @JsonIgnore
    private Email_msgs email;
    @ManyToOne
    @JoinColumn(name = "label_id")
    private Label label;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore // <-- Add here to prevent circular reference during serialization
    private User user;
    private Instant deletedAt;
    // Inbox/Sent/Archive specifics if needed
    private Boolean isRead = false;
    private Boolean isDeleted = false;

    public EmailLabel() {
    }

    public EmailLabel(Email_msgs email, Label label, User user) {
        this.email = email;
        this.label = label;
        this.user = user;
    }

    // getters/setters omitted for brevity
    public Email_msgs getEmail() {
        return email;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Instant deletedAt) {
        this.deletedAt = deletedAt;
    }

    public void setEmail(Email_msgs email) {
        this.email = email;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Label getLabel() {
        return label;
    }
    public void setLabel(Label label) {
        this.label = label;
    }


    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }

    public Boolean getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Boolean isDeleted) {
        this.isDeleted = isDeleted;
    }

    // getters/setters omitted for brevity
}
