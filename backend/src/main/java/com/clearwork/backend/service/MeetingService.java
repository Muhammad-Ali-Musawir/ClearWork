package com.clearwork.backend.service;

import com.clearwork.backend.entity.Meeting;
import com.clearwork.backend.entity.User;
import com.clearwork.backend.repository.MeetingRepository;
import com.clearwork.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
public class MeetingService {

    @Autowired
    private MeetingRepository meetingRepository;
    
    @Autowired
    private UserRepository userRepository;

    public Meeting save(Meeting meeting) {
        // Validate duration is positive
        if (meeting.getDuration() <= 0) {
            throw new IllegalArgumentException("Meeting duration must be greater than 0");
        }
        
        // Sync user relationship if userId is set but user is not
        if (meeting.getUserId() != null && meeting.getUser() == null) {
            Optional<User> userOpt = userRepository.findById(meeting.getUserId());
            if (userOpt.isPresent()) {
                meeting.setUser(userOpt.get());
            }
        }
        
        return meetingRepository.save(meeting);
    }

    public List<Meeting> getActiveMeetings(Long userId) {
        return meetingRepository.findByUserIdAndCompletedFalse(userId);
    }

    public List<Meeting> getAllMeetings(Long userId) {
        return meetingRepository.findByUserId(userId);
    }

    public void deleteById(Long id) {
        meetingRepository.deleteById(id);
    }

    // Auto-mark finished meetings as completed
    public void updateCompletedStatus() {
        meetingRepository.findAll().forEach(m -> {
            Instant endTime = m.getStartTime().plusSeconds(m.getDuration() * 60L);
            if (endTime.isBefore(Instant.now()) && !m.isCompleted()) {
                m.setCompleted(true);
                meetingRepository.save(m);
            }
        });
    }

    // Only regular meetings today (not after-hours)
    public double calculateTodayMeetingHours(Long userId) {
        updateCompletedStatus();
        Instant today = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.DAYS);
        Instant tomorrow = today.plusSeconds(86400);

        return meetingRepository.findByUserId(userId).stream()
                .filter(m -> !m.isAfterHours()) // ← NOT after-hours
                .filter(m -> {
                    Instant start = m.getStartTime();
                    return !start.isBefore(today) && start.isBefore(tomorrow);
                })
                .mapToDouble(m -> m.getDuration() / 60.0)
                .sum();
    }

    // Only after-hours meetings today
    public double calculateTodayAfterHours(Long userId) {
        updateCompletedStatus();
        Instant today = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.DAYS);
        Instant tomorrow = today.plusSeconds(86400);

        return meetingRepository.findByUserId(userId).stream()
                .filter(m -> m.isAfterHours()) // ← ONLY after-hours
                .filter(m -> {
                    Instant start = m.getStartTime();
                    return !start.isBefore(today) && start.isBefore(tomorrow);
                })
                .mapToDouble(m -> m.getDuration() / 60.0)
                .sum();
    }

    public int calculateScore(double meetingHours, double afterHours) {
        double penalty = (meetingHours * 4) + (afterHours * 10);
        int score = (int) Math.max(20, 100 - penalty);
        return Math.min(100, score);
    }
}