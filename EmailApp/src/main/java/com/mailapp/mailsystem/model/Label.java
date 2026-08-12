package com.mailapp.mailsystem.model;


import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity
@Table(name = "labels")
public class Label {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Label name cannot be empty")
    private String name;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)  // label owner
    @JsonIgnore // Ignore this field during serialization
    private User user;


    public Label() {}

    public Label(String name, User user) {
        this.name = name;
        this.user = user;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }


}
