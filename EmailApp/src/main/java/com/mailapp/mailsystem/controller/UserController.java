package com.mailapp.mailsystem.controller;

import com.mailapp.mailsystem.service.ContactService;
import com.mailapp.mailsystem.service.LabelService;
import com.mailapp.mailsystem.service.UserService;

import jakarta.validation.Valid;

import com.mailapp.mailsystem.dto.ContactRequest;
import com.mailapp.mailsystem.dto.ContactResponse;
import com.mailapp.mailsystem.dto.LabelRequest;
import com.mailapp.mailsystem.dto.LabelResponse;
import com.mailapp.mailsystem.dto.LoginRequest;
import com.mailapp.mailsystem.dto.LoginResponse;
import com.mailapp.mailsystem.dto.RegisterRequest;
import com.mailapp.mailsystem.model.User;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/users") // all user endpoints start here
public class UserController {

    private final UserService userService;
    private final LabelService labelService;
    private final ContactService contactService;

    public UserController(UserService userService, LabelService labelService, ContactService contactService) {
        this.userService = userService;
        this.labelService = labelService;
        this.contactService = contactService;
    }

    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@Valid @RequestBody RegisterRequest req) {

        User user = User.builder()
                .firstName(req.firstName)
                .lastName(req.lastName)
                .age(req.age)
                .emailAddress(req.emailAddress)
                .passwordHash(req.password)
                .build();

        userService.createUser(user);

        return ResponseEntity.ok("User registered successfully");
    }
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {

        User user = userService.login(req.emailAddress, req.password);

        return new LoginResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmailAddress()
        );
    }
    @PostMapping("/{userId}/folders")
    public LabelResponse createLabel(
        @PathVariable Long userId,
        @Valid @RequestBody LabelRequest req) {
        return labelService.createLabel(userId, req.getName());
    }

    @DeleteMapping("/{userId}/contacts/{contactId}")
    public String deleteContact(
            @PathVariable Long userId,
            @PathVariable Long contactId) {

        contactService.deleteContact(userId, contactId);
        return "Contact deleted successfully";
    }
    @DeleteMapping("/{userId}/folders/{labelId}")
    public String deleteLabel(
            @PathVariable Long userId,
            @PathVariable Long labelId) {

        labelService.deleteLabel(userId, labelId);
        return "Label deleted successfully";
    }
    @GetMapping("/{userId}/folders")
    public List<LabelResponse> getLabels(@PathVariable Long userId) {
        return labelService.getAllLabels(userId);
    }
    @PostMapping("/{userId}/contacts")
    public ContactResponse addContact(
            @PathVariable Long userId,
            @RequestBody ContactRequest req) {

        return contactService.createContact(userId, req);
    }

    @GetMapping("/{userId}/contacts")
    public List<ContactResponse> listContacts(@PathVariable Long userId) {
        return contactService.getContacts(userId);
    }
    @PutMapping("/{userId}/contacts/{contactId}")
    public ContactResponse editContact(
            @PathVariable Long userId,
            @PathVariable Long contactId,
            @RequestBody ContactRequest req) {

        return contactService.updateContact(userId, contactId, req);
    }


}
