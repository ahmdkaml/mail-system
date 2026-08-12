package com.mailapp.mailsystem.service;

import java.io.File;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.mailapp.mailsystem.adapter.EmailAdapter;
import com.mailapp.mailsystem.dto.EmailDraftRequest;
import com.mailapp.mailsystem.dto.EmailResponse;
import com.mailapp.mailsystem.dto.EmailSendMultipartRequest;
import com.mailapp.mailsystem.dto.EmailSendRequest;
import com.mailapp.mailsystem.factory.EmailFactory;
import com.mailapp.mailsystem.model.EmailLabel;
import com.mailapp.mailsystem.model.Email_msgs;
import com.mailapp.mailsystem.model.Label;
import com.mailapp.mailsystem.model.User;
import com.mailapp.mailsystem.repository.EmailLabelRepository;
import com.mailapp.mailsystem.repository.Email_msgsRepository;
import com.mailapp.mailsystem.repository.LabelRepository;
import com.mailapp.mailsystem.repository.UserRepository;
import com.mailapp.mailsystem.sender.EmailSender;

import jakarta.transaction.Transactional;


@Service
public class EmailService implements EmailSender {

    private final EmailLabelRepository emailLabelRepository;
    private final Email_msgsRepository emailRepository;
    private final UserRepository userRepository;
    private final LabelRepository labelRepository;

    public EmailService(EmailLabelRepository emailLabelRepository,
            Email_msgsRepository emailRepository,
            UserRepository userRepository, LabelRepository labelRepository) {
        this.emailLabelRepository = emailLabelRepository;
        this.emailRepository = emailRepository;
        this.userRepository = userRepository;
        this.labelRepository = labelRepository;
    }

    @Override
    public EmailResponse send(Long senderId, EmailSendRequest req) {
        return sendEmail(senderId, req); // you already have sendEmail()
    }

    @Autowired
    private EmailAdapter emailAdapter;

    private EmailResponse sendEmailTemplate(
            Long senderId,
            List<String> toAddresses,
            Function<User, Email_msgs> emailCreator,
            Consumer<Email_msgs> attachmentHandler) {

        // 1) Load sender
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found"));

        // 2) Validate receivers
        if (toAddresses == null || toAddresses.isEmpty()) {
            throw new IllegalArgumentException("At least one receiver email required");
        }

        // 3) Create base email (via factory / strategy)
        Email_msgs email = emailCreator.apply(sender);

        // save early so ID exists (for file paths)
        emailRepository.save(email);

        // 4) Handle attachments (no-op for JSON, real logic for multipart)
        attachmentHandler.accept(email);

        // 5) Assign SENT label for sender
        assignLabelToEmail(email, sender, "SENT");

        // 6) Resolve distinct receivers once
        List<User> receivers = toAddresses.stream()
                .distinct()
                .map(address -> userRepository.findByEmailAddress(address)
                        .orElseThrow(() -> new IllegalArgumentException("Receiver not found: " + address)))
                .collect(Collectors.toList());

        // 7) Assign INBOX label for each receiver
        receivers.forEach(receiver -> assignLabelToEmail(email, receiver, "INBOX"));

        // 8) Save receivers list into email entity
        email.setReceivers(receivers);

        emailRepository.save(email);
        EmailResponse dto = emailAdapter.toDTO(email);
        return dto;
    }

    @Transactional
    public EmailResponse sendEmail(Long senderId, EmailSendRequest req) {
        return sendEmailTemplate(
                senderId,
                req.getTo(),
                sender -> EmailFactory.createEmail(req, sender, null),
                email -> {
                    // JSON send: no attachments to process
                });
    }

    @Transactional
    public EmailResponse sendEmailWithFiles(Long senderId, EmailSendMultipartRequest req) {

        return sendEmailTemplate(
                senderId,
                req.getTo(),
                sender -> EmailFactory.createMultipart(req, sender, null),
                email -> {
                    // FILE UPLOAD HANDLING (moved here as the "hook")

                    String basePath = "C:\\VS\\Email\\EmailProject\\email-app-front\\public\\" + email.getId();
                    File folder = new File(basePath);
                    folder.mkdirs();

                    List<String> savedFiles = new ArrayList<>();

                    if (req.getAttachments() != null) {
                        for (MultipartFile file : req.getAttachments()) {
                            String filePath = basePath + "/" + file.getOriginalFilename();
                            try {
                                file.transferTo(new File(filePath));
                                savedFiles.add("" + email.getId() + "\\" + file.getOriginalFilename());
                            } catch (Exception e) {
                                throw new RuntimeException("Failed saving file: " + file.getOriginalFilename(), e);
                            }
                        }
                    }

                    email.setAttachments(savedFiles);
                });
    }

    public Page<EmailResponse> getEmailsByLabelName(
            Long userId,
            String labelName,
            int page,
            int size) {
        Page<EmailLabel> pageResult = emailLabelRepository.findByUser_IdAndLabel_NameAndIsDeletedFalse(
                userId,
                labelName,
                PageRequest.of(page, size, Sort.by("id").descending()));

        return pageResult.map(m -> {
            EmailResponse dto = emailAdapter.toDTO(m.getEmail());
            dto.setRead(Boolean.TRUE.equals(m.getIsRead()));
            return dto;
        });
    }

    public Page<EmailResponse> getInbox(
            Long userId,
            int page,
            int size) {
        return getEmailsByLabelName(userId, "INBOX", page, size);
    }

    public Page<EmailResponse> getSent(
            Long userId,
            int page,
            int size) {
        return getEmailsByLabelName(userId, "SENT", page, size);
    }

    public Page<EmailResponse> getTrash(
            Long userId,
            int page,
            int size) {
        Page<EmailLabel> pageResult = emailLabelRepository.findByUser_IdAndIsDeletedTrue(
                userId,
                PageRequest.of(page, size, Sort.by("deletedAt").descending()));

        return pageResult.map(m -> {
            EmailResponse dto = emailAdapter.toDTO(m.getEmail());
            dto.setRead(Boolean.TRUE.equals(m.getIsRead()));
            return dto;
        });
    }

    @Transactional
    public void moveEmailToTrash(Long userId, Long emailId) {

        // find mapping for this user & email
        var mapping = emailLabelRepository.findByEmail_IdAndUser_Id(emailId, userId)
                .stream().findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Email not found for user"));

        mapping.setIsDeleted(true);
        mapping.setDeletedAt(Instant.now().plus(1, ChronoUnit.MINUTES));

        emailLabelRepository.save(mapping);
    }

    @Transactional
    public void restoreEmail(Long userId, Long emailId) {

        var mapping = emailLabelRepository.findByEmail_IdAndUser_Id(emailId, userId)
                .stream().findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Email not found or not yours"));

        // If already restored
        if (!mapping.getIsDeleted()) {
            throw new IllegalArgumentException("Email is not in trash");
        }

        mapping.setIsDeleted(false);
        emailLabelRepository.save(mapping);
    }

    @Transactional
    public void permanentlyDeleteEmail(Long userId, Long emailId) {

        var mapping = emailLabelRepository.findByEmail_IdAndUser_Id(emailId, userId)
                .stream().findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Email not found for user"));

        // delete this user-email relation
        emailLabelRepository.delete(mapping);

        // check if email still belongs to another user (sent or inbox)
        boolean stillExistsForOthers = emailLabelRepository.findByEmail_Id(emailId).size() > 0;

        if (!stillExistsForOthers) {
            emailRepository.deleteById(emailId); // delete core email
        }
    }

    @Transactional
    public void addLabelToEmail(Long userId, Long emailId, Long labelId) {

        // Check label exists and belongs to user
        var label = labelRepository.findById(labelId)
                .orElseThrow(() -> new IllegalArgumentException("Label not found"));

        if (!label.getUser().getId().equals(userId))
            throw new IllegalArgumentException("Label does not belong to user");

        if (List.of("INBOX", "SENT", "TRASH").contains(label.getName().toUpperCase()))
            throw new IllegalArgumentException("Cannot manually assign system folders");

        // Check email exists
        var email = emailRepository.findById(emailId)
                .orElseThrow(() -> new IllegalArgumentException("Email not found"));

        // Check if mapping already exists (avoid duplicate)
        //var exists = emailLabelRepository.findByUserAndEmail(label.getUser(), email)
        //        .isPresent();
        var exists = false; 
        if (!exists) {
            emailLabelRepository.save(new EmailLabel(email, label, label.getUser()));
        }
    }

    @Transactional
    public void removeLabelFromEmail(Long userId, Long emailId, Long labelId) {

        var mapping = emailLabelRepository.findByUser_IdAndLabel_Id(userId, labelId)
                .stream().filter(m -> m.getEmail().getId().equals(emailId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("This label is not assigned to the email"));

        emailLabelRepository.delete(mapping);
    }

    public List<EmailResponse> searchEmails(
            Long userId,
            String query,
            String from,
            String to,
            String subject) {

        final String q = (query != null) ? query.toLowerCase().trim() : "";
        final String fromFilter = (from != null) ? from.toLowerCase().trim() : "";
        final String toFilter = (to != null) ? to.toLowerCase().trim() : "";
        final String subjectFilter = (subject != null) ? subject.toLowerCase().trim() : "";

        final boolean hasSpecificFilters = !fromFilter.isEmpty() || !toFilter.isEmpty() || !subjectFilter.isEmpty();
        final boolean hasQuery = !q.isEmpty();

        var filteredEmails = emailLabelRepository.findByUser_Id(userId).stream()
                .filter(m -> !Boolean.TRUE.equals(m.getIsDeleted())) // exclude trash
                .filter(m -> {
                    final Email_msgs email = m.getEmail();

                    if (!hasQuery && !hasSpecificFilters) {
                        return false;
                    }

                    boolean primaryQueryMatches = true;

                    // Primary query search across sender, receivers, subject, body
                    if (hasQuery) {
                        boolean senderMatch = email.getSender().getEmailAddress().toLowerCase().contains(q);
                        boolean receiverMatch = email.getReceivers().stream().anyMatch(r -> r.getEmailAddress().toLowerCase().contains(q));
                        boolean subjectMatch = email.getSubject() != null && email.getSubject().toLowerCase().contains(q);
                        boolean bodyMatch = email.getBody() != null && email.getBody().toLowerCase().contains(q);
                        primaryQueryMatches = senderMatch || receiverMatch || subjectMatch || bodyMatch;
                    }
                    // Additional specific filters
                    if (hasSpecificFilters) {
                        boolean fromMatche = fromFilter.isEmpty() || email.getSender().getEmailAddress().toLowerCase().contains(fromFilter);
                        boolean toMatche = toFilter.isEmpty() || email.getReceivers().stream().anyMatch(r -> r.getEmailAddress().toLowerCase().contains(toFilter));
                        boolean subjectMatche = subjectFilter.isEmpty() || (email.getSubject() != null && email.getSubject().toLowerCase().contains(subjectFilter));
                        return primaryQueryMatches && fromMatche && toMatche && subjectMatche;
                    }
                    // default search by primary query only
                    return primaryQueryMatches;
                })
                .collect(Collectors.toMap(
                        m -> m.getEmail().getId(),
                        m -> m,
                        (existing, replacement) -> existing))
                .values().stream()
                .map(m -> {
                    EmailResponse dto = emailAdapter.toDTO(m.getEmail());
                    dto.setRead(Boolean.TRUE.equals(m.getIsRead()));
                    return dto;
                })
                .collect(Collectors.toList());

        return filteredEmails;

        // return emailLabelRepository.findByUser_Id(userId).stream()
        // .filter(m -> !m.getIsDeleted()) // exclude trash
        // .map(EmailLabel::getEmail)
        // .distinct() // avoid duplicates if email has many labels
        // .filter(email -> (email.getSubject() != null &&
        // email.getSubject().toLowerCase().contains(q)) ||
        // (email.getBody() != null && email.getBody().toLowerCase().contains(q)))
        // .map(emailAdapter::toDTO)
        // .collect(Collectors.toList());
    }

    @Transactional
    public EmailResponse saveDraft(Long userId, EmailDraftRequest req) {

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Email_msgs email = EmailFactory.createDraft(req, user);

        emailRepository.save(email);

        // Ensure draft label exists
        var draft = labelRepository.findByUserIdAndName(userId, "DRAFT")
                .orElseGet(() -> {
                    Label l = new Label();
                    l.setName("DRAFT");
                    l.setUser(user);
                    return labelRepository.save(l);
                });

        EmailLabel rel = new EmailLabel(email, draft, user);
        emailLabelRepository.save(rel);

        return emailAdapter.toDTO(email);
    }

    private void assignLabelToEmail(Email_msgs email, User user, String labelName) {
        Label label = createLabelIfMissing(user, labelName);
        EmailLabel mapping = new EmailLabel(email, label, user);
        emailLabelRepository.save(mapping);
    }

    private Label createLabelIfMissing(User user, String name) {
        return labelRepository.findByUserIdAndName(user.getId(), name)
                .orElseGet(() -> labelRepository.save(new Label(name, user)));
    }

    public List<EmailResponse> getDrafts(Long userId) {
        return emailRepository.findBySenderId(userId).stream()
                .filter(e -> "DRAFT".equalsIgnoreCase(e.getType()))
                .map(emailAdapter::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EmailResponse sendDraft(Long userId, Long emailId, EmailSendRequest req) {

        Email_msgs draft = emailRepository.findById(emailId)
                .orElseThrow(() -> new IllegalArgumentException("Draft not found"));

        // *** Security rule ***
        if (!draft.getSender().getId().equals(userId))
            throw new IllegalArgumentException("Not your draft");

        // Must have at least one receiver either from saved draft or request
        if ((draft.getReceivers() == null || draft.getReceivers().isEmpty()) &&
                (req.getTo() == null || req.getTo().isEmpty()))
            throw new IllegalArgumentException("Receiver email required to send draft");

        draft.setType("SENT");
        draft.setDate(LocalDateTime.now());

        // 1️⃣ Sender gets SENT
        assignLabelToEmail(draft, draft.getSender(), "SENT");

        // Decide the receiver list:
        List<String> receiverEmails = (req.getTo() != null && !req.getTo().isEmpty())
                ? req.getTo().stream().distinct().collect(Collectors.toList()) // updated receivers
                : draft.getReceivers().stream() // receivers already stored in draft
                        .map(User::getEmailAddress)
                        .distinct().collect(Collectors.toList());

        // 2️⃣ Convert emails → users (no duplicates)
        List<User> receivers = receiverEmails.stream()
                .map(addr -> userRepository.findByEmailAddress(addr)
                        .orElseThrow(() -> new IllegalArgumentException("Receiver not found: " + addr)))
                .collect(Collectors.toList());

        // Save receivers to entity in case draft had none
        draft.setReceivers(receivers);

        // 3️⃣ For each receiver → INBOX
        receivers.forEach(r -> assignLabelToEmail(draft, r, "INBOX"));

        emailRepository.save(draft);

        return emailAdapter.toDTO(draft);
    }

    @Transactional
    public EmailResponse updateDraft(Long userId, Long emailId, EmailDraftRequest req) {

        Email_msgs draft = emailRepository.findById(emailId)
                .orElseThrow(() -> new IllegalArgumentException("Draft not found"));

        if (!draft.getSender().getId().equals(userId))
            throw new IllegalArgumentException("Not your draft");

        // Update only fields provided
        if (req.getSubject() != null)
            draft.setSubject(req.getSubject());
        if (req.getEmailBody() != null)
            draft.setBody(req.getEmailBody());
        if (req.getPriority() != null)
            draft.setPriority(req.getPriority());

        // (optional future upgrade) update attachments

        emailRepository.save(draft);

        return emailAdapter.toDTO(draft);
    }

    @Transactional
    public void markAsRead(Long userId, Long emailId) {

        var label = emailLabelRepository.findByEmailIdAndUserId(emailId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Email not found for this user"));

        label.setIsRead(true);
        emailLabelRepository.save(label);
    }

    @Transactional
    public void markAsUnread(Long userId, Long emailId) {

        var label = emailLabelRepository.findByEmailIdAndUserId(emailId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Email not found for this user"));

        label.setIsRead(false);
        emailLabelRepository.save(label);
    }

    public ResponseEntity<Resource> downloadAttachment(Long emailId, String filename) {

        // Build path based on your storage logic
        String basePath = System.getProperty("user.dir") + "/uploads/email_" + emailId;
        File file = new File(basePath + "/" + filename);

        if (!file.exists())
            throw new IllegalArgumentException("File not found: " + filename);

        Resource resource = new FileSystemResource(file);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(file.length())
                .body(resource);
    }
    public void setLabelName(Long labelId, String name) {
        var label = labelRepository.findById(labelId)
                .orElseThrow(() -> new IllegalArgumentException("Label not found"));

        label.setName(name);
        labelRepository.save(label);
    }

}