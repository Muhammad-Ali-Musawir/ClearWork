// src/main/java/com/clearwork/backend/repository/WeeklyTotalRepository.java
package com.clearwork.backend.repository;
import com.clearwork.backend.entity.WeeklyTotal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface WeeklyTotalRepository extends JpaRepository<WeeklyTotal, Long> {
    @Query("SELECT w FROM WeeklyTotal w WHERE w.user.id = :userId")
    List<WeeklyTotal> findByUserId(@Param("userId") Long userId);
}