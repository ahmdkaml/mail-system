package com.mailapp.mailsystem.adapter;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.mailapp.mailsystem.dto.EmailResponse;
import com.mailapp.mailsystem.model.Email_msgs;
import com.mailapp.mailsystem.repository.EmailLabelRepository;

@Component
public class EmailAdapter {

    private final EmailLabelRepository emailLabelRepository;

    public EmailAdapter(EmailLabelRepository emailLabelRepository) {
        this.emailLabelRepository = emailLabelRepository;
    }

    /** Converts Email Entity → DTO */
    public EmailResponse toDTO(Email_msgs email) {

        EmailResponse dto = new EmailResponse();
        dto.setId(email.getId());
        dto.setFrom(email.getSender().getEmailAddress());

        // Receivers = users who have INBOX label for this email
        List<String> receivers = emailLabelRepository.findByEmail_Id(email.getId())
                .stream()
                .filter(el -> "INBOX".equalsIgnoreCase(el.getLabel().getName()))
                .map(el -> el.getUser().getEmailAddress())
                .distinct()
                .collect(Collectors.toList());

        dto.setTo(receivers);
        dto.setSubject(email.getSubject());
        dto.setEmailBody(email.getBody());
        dto.setAttachments(email.getAttachments());
        dto.setPriority(email.getPriority());
        dto.setDate(email.getDate());
        dto.setLabels(
                emailLabelRepository.findByEmail_Id(email.getId())
                        .stream()
                        .map(el -> el.getLabel().getId())
                        .collect(Collectors.toSet())
        );

        // Receiver-specific, keep default for now
        dto.setRead(false);

        return dto;
    }
}