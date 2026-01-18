// src/main/java/com/clearwork/backend/repository/CheckInRepository.java
package com.clearwork.backend.repository;
import com.clearwork.backend.entity.CheckIn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface CheckInRepository extends JpaRepository<CheckIn, Long> {
    @Query("SELECT c FROM CheckIn c WHERE c.user.id = :userId")
    List<CheckIn> findByUserId(@Param("userId") Long userId);
    
    @Query("SELECT c FROM CheckIn c WHERE c.user.id = :userId AND c.date = :date")
    CheckIn findByUserIdAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);
}