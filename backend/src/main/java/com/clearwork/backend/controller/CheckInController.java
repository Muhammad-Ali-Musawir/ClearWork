package com.clearwork.backend.controller;

import com.clearwork.backend.entity.CheckIn;
import com.clearwork.backend.entity.User;
import com.clearwork.backend.repository.CheckInRepository;
import com.clearwork.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class CheckInController {

    @Autowired
    private CheckInRepository checkInRepository;
    
    @Autowired
    private UserRepository userRepository;

    private User getOrCreateDefaultUser(Long id) {
        return userRepository.findById(id).orElseGet(() -> {
            User newUser = new User();
            newUser.setConsentGiven(true);
            newUser.setTrackingPaused(false);
            return userRepository.save(newUser);
        });
    }

    @PostMapping("/check-in")
    public ResponseEntity<?> createCheckIn(@RequestBody Map<String, Object> checkInData) {
        try {
            Long userId;
            if (checkInData.get("user") instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> userMap = (Map<String, Object>) checkInData.get("user");
                userId = Long.valueOf(userMap.get("id").toString());
            } else {
                userId = Long.valueOf(checkInData.get("userId") != null 
                    ? checkInData.get("userId").toString() 
                    : "1");
            }
            
            User user = getOrCreateDefaultUser(userId);
            
            // Check if tracking is paused
            if (user.isTrackingPaused()) {
                return ResponseEntity.status(403)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Tracking is paused. Please resume tracking to add check-ins.\"}");
            }
            
            // Parse date
            LocalDate date = LocalDate.now();
            if (checkInData.containsKey("date") && checkInData.get("date") != null) {
                String dateStr = checkInData.get("date").toString();
                if (dateStr.contains("T")) {
                    date = LocalDate.parse(dateStr.split("T")[0]);
                } else {
                    date = LocalDate.parse(dateStr);
                }
            }
            
            // Check if check-in already exists for this date
            CheckIn existing = checkInRepository.findByUserIdAndDate(userId, date);
            
            CheckIn checkIn;
            if (existing != null) {
                checkIn = existing;
            } else {
                checkIn = new CheckIn();
                checkIn.setUser(user);
                checkIn.setDate(date);
            }
            
            checkIn.setEnergyLevel(checkInData.get("energyLevel").toString());
            checkIn.setNote(checkInData.containsKey("note") && checkInData.get("note") != null 
                ? checkInData.get("note").toString() : "");
            
            checkIn = checkInRepository.save(checkIn);
            
            return ResponseEntity.ok(checkIn);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error saving check-in: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @GetMapping("/check-in/{userId}")
    public List<CheckIn> getCheckIns(@PathVariable Long userId) {
        return checkInRepository.findByUserId(userId);
    }

    @GetMapping("/check-in/{userId}/today")
    public ResponseEntity<?> getTodayCheckIn(@PathVariable Long userId) {
        CheckIn checkIn = checkInRepository.findByUserIdAndDate(userId, LocalDate.now());
        if (checkIn == null) {
            return ResponseEntity.ok().body("{\"found\":false}");
        }
        return ResponseEntity.ok(checkIn);
    }

    @DeleteMapping("/check-in/{id}")
    public ResponseEntity<?> deleteCheckIn(@PathVariable Long id) {
        try {
            checkInRepository.deleteById(id);
            return ResponseEntity.ok().body("{\"message\":\"Check-in deleted successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error deleting check-in: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }
}
