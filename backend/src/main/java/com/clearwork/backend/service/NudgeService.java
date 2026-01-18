package com.clearwork.backend.service;

import com.clearwork.backend.entity.Meeting;
import com.clearwork.backend.entity.CheckIn;
import com.clearwork.backend.repository.MeetingRepository;
import com.clearwork.backend.repository.CheckInRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
public class NudgeService {

    @Autowired
    private MeetingRepository meetingRepository;
    
    @Autowired
    private CheckInRepository checkInRepository;

    public List<Map<String, Object>> generateNudges(Long userId) {
        List<Map<String, Object>> nudges = new ArrayList<>();
        
        // Get today's meetings
        Instant today = Instant.now().truncatedTo(ChronoUnit.DAYS);
        Instant tomorrow = today.plusSeconds(86400);
        
        List<Meeting> todayMeetings = meetingRepository.findByUserId(userId).stream()
            .filter(m -> {
                Instant start = m.getStartTime();
                return start != null && !start.isBefore(today) && start.isBefore(tomorrow);
            })
            .sorted(Comparator.comparing(Meeting::getStartTime))
            .toList();
        
        double todayMeetingHours = todayMeetings.stream()
            .filter(m -> !m.isAfterHours())
            .mapToDouble(m -> m.getDuration() / 60.0)
            .sum();
        
        double todayAfterHours = todayMeetings.stream()
            .filter(Meeting::isAfterHours)
            .mapToDouble(m -> m.getDuration() / 60.0)
            .sum();
        
        // Get this week's data
        LocalDate todayLocal = LocalDate.now();
        LocalDate weekStart = todayLocal.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);
        
        Instant weekStartInstant = weekStart.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant weekEndInstant = weekEnd.atTime(23, 59, 59).atZone(ZoneId.systemDefault()).toInstant();
        
        List<Meeting> weekMeetings = meetingRepository.findByUserId(userId).stream()
            .filter(m -> {
                Instant start = m.getStartTime();
                return start != null && !start.isBefore(weekStartInstant) && !start.isAfter(weekEndInstant);
            })
            .toList();
        
        double weekMeetingHours = weekMeetings.stream()
            .filter(m -> !m.isAfterHours())
            .mapToDouble(m -> m.getDuration() / 60.0)
            .sum();
        
        double weekAfterHours = weekMeetings.stream()
            .filter(Meeting::isAfterHours)
            .mapToDouble(m -> m.getDuration() / 60.0)
            .sum();
        
        // Get recent check-ins
        List<CheckIn> recentCheckIns = checkInRepository.findByUserId(userId).stream()
            .filter(c -> c.getDate() != null && !c.getDate().isBefore(todayLocal.minusDays(7)))
            .sorted(Comparator.comparing(CheckIn::getDate).reversed())
            .toList();
        
        // Generate contextual nudges
        
        // Nudge 1: High meeting hours today (trigger at 5 hours)
        if (todayMeetingHours > 5) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "warning");
            nudge.put("priority", "high");
            nudge.put("message", String.format("You've had %.1f hours of meetings today (above 5 hours). Consider blocking focus time tomorrow.", todayMeetingHours));
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Nudge 2: After-hours work
        if (todayAfterHours > 0) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "warning");
            nudge.put("priority", "high");
            nudge.put("message", String.format("You worked %.1f hours after hours today. Try finishing earlier tomorrow for better work-life balance.", todayAfterHours));
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Nudge 3: Weekly meeting overload
        if (weekMeetingHours > 25) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "info");
            nudge.put("priority", "medium");
            nudge.put("message", String.format("This week: %.1f hours in meetings. Consider reducing meeting frequency next week.", weekMeetingHours));
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Nudge 4: Low energy levels
        long lowEnergyDays = recentCheckIns.stream()
            .filter(c -> "Low".equals(c.getEnergyLevel()))
            .count();
        if (lowEnergyDays >= 3) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "info");
            nudge.put("priority", "medium");
            nudge.put("message", "You've reported low energy on multiple days. Consider scheduling more breaks or lighter days.");
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Nudge 5: Upcoming heavy day
        LocalDate tomorrowLocal = todayLocal.plusDays(1);
        Instant tomorrowInstant = tomorrowLocal.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant tomorrowEnd = tomorrowLocal.atTime(23, 59, 59).atZone(ZoneId.systemDefault()).toInstant();
        
        double tomorrowMeetingHours = meetingRepository.findByUserId(userId).stream()
            .filter(m -> {
                Instant start = m.getStartTime();
                return start != null && !start.isBefore(tomorrowInstant) && !start.isAfter(tomorrowEnd);
            })
            .filter(m -> !m.isAfterHours())
            .mapToDouble(m -> m.getDuration() / 60.0)
            .sum();
        
        if (tomorrowMeetingHours > 6) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "info");
            nudge.put("priority", "medium");
            nudge.put("message", String.format("Tomorrow looks busy with %.1f hours of meetings. Protect your morning for deep work!", tomorrowMeetingHours));
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Nudge 6: Positive reinforcement
        if (todayMeetingHours <= 4 && todayAfterHours == 0 && weekMeetingHours <= 20) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "success");
            nudge.put("priority", "low");
            nudge.put("message", "Great balance today! You're maintaining healthy meeting hours and work-life boundaries.");
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Always provide at least one nudge - general encouragement if no specific conditions met
        if (nudges.isEmpty()) {
            Map<String, Object> nudge = new HashMap<>();
            nudge.put("type", "info");
            nudge.put("priority", "low");
            if (todayMeetings.isEmpty()) {
                nudge.put("message", "No meetings scheduled for today. Great opportunity for focused work!");
            } else {
                nudge.put("message", String.format("You have %.1f hours of meetings today. Keep track of your workload balance!", todayMeetingHours));
            }
            nudge.put("timestamp", Instant.now().toString());
            nudges.add(nudge);
        }
        
        // Sort by priority
        Map<String, Integer> priorityOrder = Map.of("high", 0, "medium", 1, "low", 2);
        nudges.sort((a, b) -> {
            String priorityA = (String) a.get("priority");
            String priorityB = (String) b.get("priority");
            return Integer.compare(
                priorityOrder.getOrDefault(priorityA, 3),
                priorityOrder.getOrDefault(priorityB, 3)
            );
        });
        
        return nudges;
    }
}

