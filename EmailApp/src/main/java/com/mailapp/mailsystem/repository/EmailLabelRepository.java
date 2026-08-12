package com.mailapp.mailsystem.repository;

import com.mailapp.mailsystem.model.EmailLabel;
import com.mailapp.mailsystem.model.Email_msgs;
import com.mailapp.mailsystem.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface EmailLabelRepository extends JpaRepository<EmailLabel, Long> {

    Optional<EmailLabel> findByEmailIdAndUserId(Long emailId, Long userId);

    List<EmailLabel> findByUser_IdAndLabel_Id(Long userId, Long labelId);

    Optional<EmailLabel> findByUserAndEmail(User user, Email_msgs email);

    List<EmailLabel> findByEmail_IdAndUser_Id(Long emailId, Long userId);

    List<EmailLabel> findByUser_Id(Long userId);

    List<EmailLabel> findByEmail_Id(Long emailId);

    Optional<EmailLabel> findByUser_IdAndEmail_Id(Long userId, Long emailId);

    boolean existsByUser_IdAndEmail_Id(Long userId, Long emailId);

    @Query("""
                SELECT l FROM EmailLabel l
                WHERE l.isDeleted = true
                  AND l.deletedAt <= :now
            """)
    List<EmailLabel> findExpiredDeletedLabels(@Param("now") Instant now);

    boolean existsByEmail(Email_msgs email);

    Page<EmailLabel> findByUser_IdAndLabel_NameAndIsDeletedFalse(
            Long userId,
            String labelName,
            Pageable pageable);

    Page<EmailLabel> findByUser_IdAndIsDeletedTrue(
            Long userId,
            Pageable pageable);
}
