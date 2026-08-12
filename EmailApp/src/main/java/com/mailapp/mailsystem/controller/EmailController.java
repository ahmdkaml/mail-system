package com.mailapp.mailsystem.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity; // <-- create this DTO
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mailapp.mailsystem.decorator.LoggingEmailDecorator;
import com.mailapp.mailsystem.dto.EmailDraftRequest;
import com.mailapp.mailsystem.dto.EmailResponse;
import com.mailapp.mailsystem.dto.EmailSendMultipartRequest;
import com.mailapp.mailsystem.dto.EmailSendRequest;
import com.mailapp.mailsystem.sender.EmailSender;
import com.mailapp.mailsystem.service.EmailService;


@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/users/{userId}")
public class EmailController {

    @Autowired
    private EmailService emailService;

    // POST: send or store email
    @PostMapping("/emails/send")
    public EmailResponse sendEmail(
            @PathVariable Long userId,
            @RequestBody EmailSendRequest request) {
        EmailSender sender = new LoggingEmailDecorator(emailService);
        return sender.send(userId, request);
    }

    @PostMapping(value = "/emails/send", consumes = { "multipart/form-data" })
    public EmailResponse sendEmailWithAttachments(
            @PathVariable Long userId,
            @ModelAttribute EmailSendMultipartRequest req // MUST be ModelAttribute for multipart
    ) {
        return emailService.sendEmailWithFiles(userId, req);
    }

    @GetMapping("/folders/{folderName}/emails/{pageNumber}")
    public Page<EmailResponse> getEmailsForFolder(
            @PathVariable Long userId,
            @PathVariable String folderName,
            @PathVariable int pageNumber) {

        return emailService.getEmailsByLabelName(userId, folderName, pageNumber, 5);
    }

    @GetMapping("/inbox/{pageNumber}")
    public Page<EmailResponse> inbox(@PathVariable Long userId,
            @PathVariable int pageNumber) {
        return emailService.getInbox(userId, pageNumber, 5);
    }

    @GetMapping("/sent/{pageNumber}")
    public Page<EmailResponse> sent(@PathVariable Long userId,
            @PathVariable int pageNumber) {
        return emailService.getSent(userId, pageNumber, 5);
    }

    @GetMapping("/trash/{pageNumber}")
    public Page<EmailResponse> trash(@PathVariable Long userId,
            @PathVariable int pageNumber) {
        return emailService.getTrash(userId, pageNumber, 5);
    }

    @DeleteMapping("/emails/{emailId}")
    public String deleteEmail(@PathVariable Long userId,
            @PathVariable Long emailId) {
        emailService.moveEmailToTrash(userId, emailId);
        return "Email moved to trash";
    }

    @PutMapping("/emails/{emailId}/restore")
    public String restoreEmail(@PathVariable Long userId,
            @PathVariable Long emailId) {

        emailService.restoreEmail(userId, emailId);
        return "Email restored successfully";
    }

    @DeleteMapping("/emails/{emailId}/permanent")
    public String permanentlyDelete(
            @PathVariable Long userId,
            @PathVariable Long emailId) {

        emailService.permanentlyDeleteEmail(userId, emailId);
        return "Email permanently deleted";
    }

    @PutMapping("/emails/{emailId}/folders/{labelId}/add")
    public String addLabel(
            @PathVariable Long userId,
            @PathVariable Long emailId,
            @PathVariable Long labelId) {

        emailService.addLabelToEmail(userId, emailId, labelId);
        return "Label added to email";
    }
    @PutMapping("/emails/{emailId}/folders/{labelId}")
    public String setLabel(
            @RequestParam String name,
            @PathVariable Long labelId) {
        emailService.setLabelName(labelId, name);
        return "Label set to email";
    }

    @DeleteMapping("/emails/{emailId}/folders/{labelId}/remove")
    public String removeLabel(
            @PathVariable Long userId,
            @PathVariable Long emailId,
            @PathVariable Long labelId) {

        emailService.removeLabelFromEmail(userId, emailId, labelId);
        return "Label removed from email";
    }

    @GetMapping("/emails/search")
    public List<EmailResponse> searchEmails(
            @PathVariable Long userId,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String subject) {

        return emailService.searchEmails(userId, query, from, to, subject);
    }

    @PostMapping("/emails/draft")
    public EmailResponse saveDraft(@PathVariable Long userId,
            @RequestBody EmailDraftRequest request) {
        return emailService.saveDraft(userId, request);
    }

    @GetMapping("/emails/draft")
    public List<EmailResponse> getDrafts(@PathVariable Long userId) {
        return emailService.getDrafts(userId);
    }

    @PutMapping("/emails/{emailId}/send")
    public EmailResponse sendDraft(
            @PathVariable Long userId,
            @PathVariable Long emailId,
            @RequestBody EmailSendRequest request) {
        return emailService.sendDraft(userId, emailId, request);
    }
    @PutMapping("/emails/{emailId}/draft")
    public EmailResponse updateDraft(
            @PathVariable Long userId,
            @PathVariable Long emailId,
            @RequestBody EmailDraftRequest request) {

        return emailService.updateDraft(userId, emailId, request);
    }
    @PutMapping("/emails/{emailId}/read")
    public String markAsRead(@PathVariable Long userId, @PathVariable Long emailId) {
        emailService.markAsRead(userId, emailId);
        return "Email marked as read";
    }

    @PutMapping("/emails/{emailId}/unread")
    public String markAsUnread(@PathVariable Long userId, @PathVariable Long emailId) {
        emailService.markAsUnread(userId, emailId);
        return "Email marked as unread";
    }
    @GetMapping("/emails/{emailId}/attachments/{filename}")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long userId,
            @PathVariable Long emailId,
            @PathVariable String filename) {

        return emailService.downloadAttachment(emailId, filename);
    }


}
