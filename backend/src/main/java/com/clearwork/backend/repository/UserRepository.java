// src/main/java/com/clearwork/backend/repository/UserRepository.java
package com.clearwork.backend.repository;
import com.clearwork.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByResetToken(String resetToken);
}