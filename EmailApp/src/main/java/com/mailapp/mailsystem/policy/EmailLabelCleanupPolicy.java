package com.mailapp.mailsystem.policy;

import com.mailapp.mailsystem.repository.Email_msgsRepository;

import jakarta.transaction.Transactional;

import com.mailapp.mailsystem.model.EmailLabel;
import com.mailapp.mailsystem.model.Email_msgs;
import com.mailapp.mailsystem.repository.EmailLabelRepository;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Component;

@Component
public class EmailLabelCleanupPolicy implements CleanupPolicy {

    private final EmailLabelRepository emailLabelRepository;
    private final Email_msgsRepository emailRepository;

    public EmailLabelCleanupPolicy(
            EmailLabelRepository emailLabelRepository,
            Email_msgsRepository emailRepository) {
        this.emailLabelRepository = emailLabelRepository;
        this.emailRepository = emailRepository;
    }

    @Override
    @Transactional
    public void cleanup() {

        // 1) find expired deleted labels
        List<EmailLabel> expiredLabels =
                emailLabelRepository.findExpiredDeletedLabels(Instant.now());

        for (EmailLabel label : expiredLabels) {

            Email_msgs email = label.getEmail();

            // 2) remove THIS label
            emailLabelRepository.delete(label);

            // 3) check if email still referenced
            boolean stillUsed =
                    emailLabelRepository.existsByEmail(email);

            // 4) if no references → delete email
            if (!stillUsed) {
                emailRepository.delete(email);
            }
        }
    }
}
