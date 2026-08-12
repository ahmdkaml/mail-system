package com.mailapp.mailsystem.factory;

import com.mailapp.mailsystem.dto.EmailDraftRequest;
import com.mailapp.mailsystem.dto.EmailSendMultipartRequest;
import com.mailapp.mailsystem.dto.EmailSendRequest;
import com.mailapp.mailsystem.model.Email_msgs;
import com.mailapp.mailsystem.model.User;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class EmailFactory {
    /** Creates a basic email (no attachments logic here) */
    // For JSON send email
    public static Email_msgs createEmail(EmailSendRequest req, User sender, List<User> receivers) {
        return Email_msgs.builder()
                .sender(sender)
                .receivers(receivers != null ? new ArrayList<>(receivers) : new ArrayList<>()) 
                .subject(req.getSubject())
                .body(req.getEmailBody())
                .priority(req.getPriority())
                .type("SENT")
                .date(LocalDateTime.now())
                .build();
    }

    // For MULTIPART (attachments later handled separately)
    public static Email_msgs createMultipart(EmailSendMultipartRequest req, User sender, List<User> receivers) {
        return Email_msgs.builder()
                .sender(sender)
                .receivers(receivers != null ? new ArrayList<>(receivers) : new ArrayList<>())  // can start null or empty
                .subject(req.getSubject())
                .body(req.getEmailBody())
                .priority(req.getPriority())
                .attachments(new ArrayList<>()) // IMPORTANT FIX
                .type("SENT") // default type
                .date(LocalDateTime.now())
                .build();
    }

    /** Creates a draft email */
    public static Email_msgs createDraft(EmailDraftRequest req, User sender) {
        return Email_msgs.builder()
                .sender(sender)
                .subject(req.getSubject())
                .body(req.getEmailBody())
                .priority(req.getPriority())
                .type("DRAFT")
                .date(null) // drafts have no date until sent
                .build();
    }
}
