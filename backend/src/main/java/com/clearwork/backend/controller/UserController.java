package com.clearwork.backend.controller;

import com.clearwork.backend.entity.User;
import com.clearwork.backend.entity.Meeting;
import com.clearwork.backend.entity.CheckIn;
import com.clearwork.backend.repository.UserRepository;
import com.clearwork.backend.repository.MeetingRepository;
import com.clearwork.backend.repository.CheckInRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class UserController {

    @Autowired private UserRepository userRepo;
    @Autowired private MeetingRepository meetingRepo;
    @Autowired private CheckInRepository checkInRepo;
    @Autowired private com.clearwork.backend.repository.WeeklyTotalRepository weeklyTotalRepo;

    @PostMapping("/consent")
    public User giveConsent(@RequestBody User user) {
        user.setConsentGiven(true);
        return userRepo.save(user);
    }

    @PutMapping("/user/{id}/consent")
    public ResponseEntity<?> updateConsent(@PathVariable Long id) {
        try {
            User user = getOrCreateDefaultUser(id);
            user.setConsentGiven(true);
            User saved = userRepo.save(user);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error updating consent: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    // Get or create default user (ID 1)
    private User getOrCreateDefaultUser(Long id) {
        return userRepo.findById(id).orElseGet(() -> {
            User newUser = new User();
            newUser.setConsentGiven(true);
            newUser.setTrackingPaused(false);
            User saved = userRepo.save(newUser);
            // If the saved user doesn't have the expected ID, we still use it
            // The frontend will work with whatever user exists
            return saved;
        });
    }

    @GetMapping("/user/{id}")
    public User getUser(@PathVariable Long id) {
        return getOrCreateDefaultUser(id);
    }

    @PutMapping("/user/{id}/pause")
    public ResponseEntity<?> togglePause(@PathVariable Long id) {
        try {
            User u = getOrCreateDefaultUser(id);
            u.setTrackingPaused(!u.isTrackingPaused());
            User saved = userRepo.save(u);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error updating tracking status: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @PutMapping("/user/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User userUpdate) {
        try {
            User user = getOrCreateDefaultUser(id);
            if (userUpdate.getEmail() != null) {
                user.setEmail(userUpdate.getEmail());
            }
            if (userUpdate.getWorkHoursStart() != null) {
                user.setWorkHoursStart(userUpdate.getWorkHoursStart());
            }
            if (userUpdate.getWorkHoursEnd() != null) {
                user.setWorkHoursEnd(userUpdate.getWorkHoursEnd());
            }
            User saved = userRepo.save(user);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error updating user: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @DeleteMapping("/user/{id}")
    public ResponseEntity<?> deleteEverything(@PathVariable Long id) {
        try {
            // Count items before deletion (for reporting)
            List<Meeting> meetings = meetingRepo.findByUserId(id);
            List<CheckIn> checkIns = checkInRepo.findByUserId(id);
            List<com.clearwork.backend.entity.WeeklyTotal> weeklyTotals = weeklyTotalRepo.findByUserId(id);
            boolean userExists = userRepo.existsById(id);
            
            int meetingCount = meetings.size();
            int checkInCount = checkIns.size();
            int weeklyTotalCount = weeklyTotals.size();
            
            // Delete the user - cascade deletion will automatically delete all related entities:
            // - All meetings (via @OnDelete CASCADE on user relationship)
            // - All check-ins (via @OnDelete CASCADE on user relationship)
            // - All weekly totals (via @OnDelete CASCADE on user relationship)
            if (userExists) {
                userRepo.deleteById(id);
            } else {
                // If user doesn't exist, manually delete orphaned records
                for (Meeting meeting : meetings) {
                    meetingRepo.deleteById(meeting.getId());
                }
                for (CheckIn checkIn : checkIns) {
                    checkInRepo.deleteById(checkIn.getId());
                }
                for (com.clearwork.backend.entity.WeeklyTotal weeklyTotal : weeklyTotals) {
                    weeklyTotalRepo.deleteById(weeklyTotal.getId());
                }
            }
            
            // Return detailed deletion summary
            Map<String, Object> summary = new HashMap<>();
            summary.put("message", "All data deleted successfully (cascade deletion applied)");
            summary.put("deleted", Map.of(
                "meetings", meetingCount,
                "checkIns", checkInCount,
                "weeklyTotals", weeklyTotalCount,
                "user", userExists ? 1 : 0
            ));
            summary.put("totalItemsDeleted", meetingCount + checkInCount + weeklyTotalCount + (userExists ? 1 : 0));
            
            return ResponseEntity.ok().body(summary);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error deleting data: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @GetMapping(value = "/user/{id}/export")
    public ResponseEntity<?> exportUserData(@PathVariable Long id) {
        try {
            User user = getOrCreateDefaultUser(id);
            List<Meeting> meetings = meetingRepo.findByUserId(id);
            List<CheckIn> checkIns = checkInRepo.findByUserId(id);

        StringBuilder csv = new StringBuilder();
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm:ss");
        DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        // User Settings Section
        csv.append("=== USER SETTINGS ===\n");
        csv.append("Field,Value\n");
        csv.append("User ID,").append(user.getId()).append("\n");
        csv.append("Email,").append(user.getEmail()).append("\n");
        csv.append("Consent Given,").append(user.isConsentGiven()).append("\n");
        csv.append("Tracking Paused,").append(user.isTrackingPaused()).append("\n");
        csv.append("Work Hours Start,").append(user.getWorkHoursStart().format(timeFormatter)).append("\n");
        csv.append("Work Hours End,").append(user.getWorkHoursEnd().format(timeFormatter)).append("\n");
        csv.append("\n");

        // Meetings Section
        csv.append("=== MEETINGS ===\n");
        csv.append("ID,Name,Start Time,Duration (minutes),After Hours,Completed\n");
        for (Meeting m : meetings) {
            csv.append(m.getId() != null ? m.getId() : "").append(",");
            csv.append(escapeCsv(m.getName())).append(",");
            csv.append(m.getStartTime() != null ? m.getStartTime().atZone(ZoneId.systemDefault()).format(dateTimeFormatter) : "").append(",");
            csv.append(m.getDuration()).append(",");
            csv.append(m.isAfterHours()).append(",");
            csv.append(m.isCompleted()).append("\n");
        }
        csv.append("\n");

        // Check-ins Section
        csv.append("=== CHECK-INS ===\n");
        csv.append("ID,Date,Energy Level,Note\n");
        for (CheckIn c : checkIns) {
            csv.append(c.getId() != null ? c.getId() : "").append(",");
            csv.append(c.getDate() != null ? c.getDate().format(dateFormatter) : "").append(",");
            csv.append(escapeCsv(c.getEnergyLevel())).append(",");
            csv.append(escapeCsv(c.getNote())).append("\n");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "clearwork_export_" + id + "_" + 
            java.time.LocalDate.now().format(dateFormatter) + ".csv");

        return ResponseEntity.ok()
                .headers(headers)
                .body(csv.toString());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error exporting data: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}