package com.mailapp.mailsystem.repository;

import com.mailapp.mailsystem.model.Label;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LabelRepository extends JpaRepository<Label, Long> {

    List<Label> findByUserId(Long userId);
    Optional<Label> findByUserIdAndName(Long userId, String name);
    

}
