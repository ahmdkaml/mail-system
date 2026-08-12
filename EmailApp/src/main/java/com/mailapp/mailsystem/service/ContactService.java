package com.mailapp.mailsystem.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.mailapp.mailsystem.dto.ContactRequest;
import com.mailapp.mailsystem.dto.ContactResponse;
import com.mailapp.mailsystem.model.Contact;
import com.mailapp.mailsystem.repository.ContactRepository;
import com.mailapp.mailsystem.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class ContactService {

     private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public ContactService(ContactRepository contactRepository, UserRepository userRepository) {
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    public ContactResponse createContact(Long userId, ContactRequest req) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Contact contact = new Contact(req.name, req.emails, user);

        contactRepository.save(contact);

        return new ContactResponse(contact.getId(), contact.getName(), contact.getEmails());
    }

    public List<ContactResponse> getContacts(Long userId) {
        return contactRepository.findByOwnerId(userId).stream()
                .map(c -> new ContactResponse(c.getId(), c.getName(), c.getEmails()))
                .toList();
    }

    public void deleteContact(Long userId, Long contactId) {

        var contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new IllegalArgumentException("Contact not found"));

        // prevent deleting other user's contact
        if (!contact.getOwner().getId().equals(userId)) {
            throw new IllegalArgumentException("You cannot delete contact of another user");
        }

        contactRepository.delete(contact);
    }
    @Transactional
    public ContactResponse updateContact(Long userId, Long contactId, ContactRequest req) {

        // Find contact & ensure it belongs to this user
        var contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new IllegalArgumentException("Contact not found"));

        if (!contact.getOwner().getId().equals(userId))
            throw new IllegalArgumentException("You don't own this contact");

        // Update fields
        if (req.name != null && !req.name.isBlank())
            contact.setName(req.name);

        if (req.emails != null && !req.emails.isEmpty())
            contact.setEmails(req.emails);

        contactRepository.save(contact);

        return new ContactResponse(contact.getId(), contact.getName(), contact.getEmails());
    }

}
