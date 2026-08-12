package com.mailapp.mailsystem.service;

import com.mailapp.mailsystem.model.Label;
import com.mailapp.mailsystem.model.User;
import com.mailapp.mailsystem.repository.LabelRepository;
import com.mailapp.mailsystem.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final LabelRepository labelRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository, LabelRepository labelRepository) {
        this.userRepository = userRepository;
        this.labelRepository = labelRepository;
    }

    /** Create a new user, after checking email duplication. */
    public User createUser(User user) {

        // Check duplicate
        if (userRepository.existsByEmailAddress(user.getEmailAddress()))
            throw new IllegalArgumentException("Email already in use");

        // Hash password
        String hashed = encoder.encode(user.getPasswordHash());
        user.setPasswordHash(hashed);

        // 1) Save user FIRST
        User savedUser = userRepository.save(user);

        // 2) Auto-create default system folders
        labelRepository.save(new Label("INBOX", savedUser));
        labelRepository.save(new Label("SENT", savedUser));
        labelRepository.save(new Label("TRASH", savedUser));
        labelRepository.save(new Label("DRAFTS", savedUser));

        return savedUser;
    }

    /** Get a user by ID. */
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    /** Get all users. */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /** Delete user by ID. */
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new IllegalArgumentException("User not found");
        }
        userRepository.deleteById(id);
    }

    /** Update user. Example: update name, age, email, etc. */
    public User updateUser(Long id, User updated) {
        User u = getUserById(id);
        u.setFirstName(updated.getFirstName());
        u.setLastName(updated.getLastName());
        u.setAge(updated.getAge());
        u.setEmailAddress(updated.getEmailAddress());
        if (updated.getPasswordHash() != null && !updated.getPasswordHash().isBlank()) {
            u.setPasswordHash(encoder.encode(updated.getPasswordHash()));
        }

        return userRepository.save(u);
    }

    public User login(String email, String password) {
        User user = userRepository.findByEmailAddress(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean matches = encoder.matches(password, user.getPasswordHash());

        if (!matches)
            throw new IllegalArgumentException("Incorrect password");

        return user;
    }

}
