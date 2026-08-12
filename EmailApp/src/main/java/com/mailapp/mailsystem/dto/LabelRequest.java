package com.mailapp.mailsystem.dto;

import jakarta.validation.constraints.NotBlank;

public class LabelRequest {
    @NotBlank(message = "Label name cannot be blank")
    private String name;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
