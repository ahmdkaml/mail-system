package com.mailapp.mailsystem.model;

import jakarta.persistence.*;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "contacts")
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // List of (label, address) pairs
    @ElementCollection
    @CollectionTable(
            name = "contact_emails",
            joinColumns = @JoinColumn(name = "contact_id")
    )
    @Column(name = "email")
    private List<String> emails;

    // Contact belongs to exactly one user
    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User owner;

    public Contact() {}

    public Contact(String name, List<String> emails, User owner) {
        this.name = name;
        this.emails = emails;
        this.owner = owner;
    }

    public Long getId() { return id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public List<String> getEmails() { return emails; }
    public void setEmails(List<String> emails) { this.emails = emails; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }
}
