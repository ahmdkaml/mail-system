package com.mailapp.mailsystem.decorator;

import com.mailapp.mailsystem.dto.EmailResponse;
import com.mailapp.mailsystem.dto.EmailSendRequest;
import com.mailapp.mailsystem.sender.EmailSender;

public class LoggingEmailDecorator implements EmailSender {

    private final EmailSender sender;

    public LoggingEmailDecorator(EmailSender sender) {
        this.sender = sender;
    }

    @Override
    public EmailResponse send(Long senderId, EmailSendRequest req) {
        System.out.println("Sending email to: " + req.getTo()); // extra feature
        return sender.send(senderId, req); // original call continues normally
    }
}
