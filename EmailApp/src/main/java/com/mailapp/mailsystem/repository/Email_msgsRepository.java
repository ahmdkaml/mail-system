package com.mailapp.mailsystem.repository;

import com.mailapp.mailsystem.model.Email_msgs;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface Email_msgsRepository extends JpaRepository<Email_msgs, Long> {
    // Query sent emails
    List<Email_msgs> findBySenderId(Long senderId);
}
