package com.mailapp.mailsystem.sender;

import com.mailapp.mailsystem.dto.EmailResponse;
import com.mailapp.mailsystem.dto.EmailSendRequest;

public interface EmailSender {
    EmailResponse send(Long senderId, EmailSendRequest req);
}
