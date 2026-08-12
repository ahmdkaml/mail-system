package com.mailapp.mailsystem.service;

import java.util.List;
import java.util.Optional;

import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

import com.mailapp.mailsystem.dto.LabelResponse;
import com.mailapp.mailsystem.model.*;
import com.mailapp.mailsystem.repository.*;

@Service
public class LabelService {
    private final UserRepository userRepository;
    private final LabelRepository labelRepository;
    private final EmailLabelRepository emailLabelRepository;

    public LabelService(UserRepository userRepository, LabelRepository labelRepository, EmailLabelRepository emailLabelRepository) {
        this.userRepository = userRepository;
        this.labelRepository = labelRepository;
        this.emailLabelRepository = emailLabelRepository;
    }
    public LabelResponse createLabel(Long userId, String labelName) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Optional<Label> existing = labelRepository.findByUserIdAndName(userId, labelName);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Label name already exists for user");
        }

        Label label = new Label(labelName, user);
        Label saved = labelRepository.save(label);
        return new LabelResponse(saved.getId(), saved.getName());
    }
   public void deleteLabel(Long userId, Long labelId) {

        var label = labelRepository.findById(labelId)
                .orElseThrow(() -> new IllegalArgumentException("Label not found"));

        // prevent deleting labels of other users
        if (!label.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("You cannot delete a label of another user");
        }

        // delete email-label mappings first to avoid FK issues
        var links = emailLabelRepository.findByUser_IdAndLabel_Id(userId, labelId);
        emailLabelRepository.deleteAll(links);

        // finally delete label
        labelRepository.delete(label);
    }

    public List<LabelResponse> getAllLabels(Long userId) {

        // Get all labels belonging to this user
        var labels = labelRepository.findByUserId(userId);

        return labels.stream()
                .map(label -> new LabelResponse(label.getId(), label.getName()))
                .collect(Collectors.toList());
    }

}
