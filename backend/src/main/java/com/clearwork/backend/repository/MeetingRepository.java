package com.clearwork.backend.repository;

import com.clearwork.backend.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    @Query("SELECT m FROM Meeting m WHERE m.user.id = :userId")
    List<Meeting> findByUserId(@Param("userId") Long userId);
    
    @Query("SELECT m FROM Meeting m WHERE m.user.id = :userId AND m.completed = false")
    List<Meeting> findByUserIdAndCompletedFalse(@Param("userId") Long userId);
}