package com.mailapp.mailsystem.repository;

import com.mailapp.mailsystem.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    // Find contacts belonging to a specific user
    // (matches Contact.owner)
    java.util.List<Contact> findByOwnerId(Long ownerId);

}
