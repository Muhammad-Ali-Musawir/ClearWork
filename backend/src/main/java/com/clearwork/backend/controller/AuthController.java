package com.clearwork.backend.controller;

import com.clearwork.backend.entity.User;
import com.clearwork.backend.repository.UserRepository;
import com.clearwork.backend.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private EmailService emailService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody Map<String, String> signupData) {
        try {
            String email = signupData.get("email");
            String password = signupData.get("password");
            Boolean consentGiven = Boolean.parseBoolean(signupData.get("consentGiven"));

            // Validate input
            if (email == null || email.trim().isEmpty()) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Email is required\"}");
            }
            
            if (password == null || password.length() < 6) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Password must be at least 6 characters\"}");
            }
            
            // Note: Consent will be collected on a separate consent page after signup

            // Check if user already exists
            Optional<User> existingUser = userRepository.findByEmail(email);
            if (existingUser.isPresent()) {
                return ResponseEntity.status(409)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Email already registered. Please login instead.\"}");
            }

            // Create new user without consent initially - consent will be collected on separate page
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setPassword(password); // In production, hash this password
            newUser.setConsentGiven(false); // Consent will be collected on separate consent page
            newUser.setTrackingPaused(false);
            
            User savedUser = userRepository.save(newUser);
            
            // Send welcome email
            emailService.sendWelcomeEmail(email, email.split("@")[0]);
            
            // Return user data (without password)
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedUser.getId());
            response.put("email", savedUser.getEmail());
            response.put("consentGiven", savedUser.isConsentGiven());
            response.put("message", "Account created successfully. Welcome email sent!");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error creating account: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        try {
            String email = loginData.get("email");
            String password = loginData.get("password");

            if (email == null || password == null) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Email and password are required\"}");
            }

            Optional<User> userOpt = userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(401)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Invalid email or password\"}");
            }

            User user = userOpt.get();
            // In production, use password hashing (BCrypt)
            if (!user.getPassword().equals(password)) {
                return ResponseEntity.status(401)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Invalid email or password\"}");
            }

            // Return user data (without password)
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("email", user.getEmail());
            response.put("consentGiven", user.isConsentGiven());
            response.put("trackingPaused", user.isTrackingPaused());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error during login: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> requestData) {
        try {
            String email = requestData.get("email");

            if (email == null || email.trim().isEmpty()) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Email is required\"}");
            }

            Optional<User> userOpt = userRepository.findByEmail(email);
            Map<String, Object> response = new HashMap<>();
            
            User user;
            if (userOpt.isEmpty()) {
                // For development: create a temporary user if email doesn't exist
                // This allows testing the reset flow without needing to sign up first
                user = new User();
                user.setEmail(email);
                user.setPassword(""); // Will be set when password is reset
                user.setConsentGiven(false);
                user.setTrackingPaused(false);
                response.put("message", "Reset token generated. Note: This email was not registered, but a temporary account has been created for development.");
                response.put("devMode", true);
            } else {
                user = userOpt.get();
                response.put("message", "If an account with that email exists, a password reset link has been sent.");
            }
            
            // Generate reset token
            String resetToken = UUID.randomUUID().toString();
            user.setResetToken(resetToken);
            user.setResetTokenExpiry(LocalDateTime.now().plusHours(1)); // Token expires in 1 hour
            userRepository.save(user);

            // Send password reset email
            try {
                emailService.sendPasswordResetEmail(email, resetToken);
                // Email sent successfully
                response.put("message", "If an account with that email exists, a password reset link has been sent.");
            } catch (Exception emailException) {
                // Email sending failed - log error but continue
                System.err.println("Email sending failed: " + emailException.getMessage());
                response.put("message", "Password reset token generated. Email could not be sent (check email configuration).");
            }
            
            // Always include token in response for development purposes
            // This allows the frontend to auto-fill the token field
            response.put("resetToken", resetToken);
            
            return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error processing password reset request: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> requestData) {
        try {
            String token = requestData.get("token");
            String newPassword = requestData.get("newPassword");

            if (token == null || token.trim().isEmpty()) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Reset token is required\"}");
            }

            if (newPassword == null || newPassword.length() < 6) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Password must be at least 6 characters\"}");
            }

            // Find user by reset token
            Optional<User> userOpt = userRepository.findByResetToken(token);
            
            // Check if token is valid and not expired
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                if (user.getResetTokenExpiry() == null || 
                    user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
                    userOpt = Optional.empty();
                }
            }

            if (userOpt.isEmpty()) {
                return ResponseEntity.status(400)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\":\"Invalid or expired reset token\"}");
            }

            User user = userOpt.get();
            user.setPassword(newPassword); // In production, hash this password
            user.setResetToken(null);
            user.setResetTokenExpiry(null);
            // If this was a newly created user (no consent given), set it now
            if (!user.isConsentGiven()) {
                user.setConsentGiven(true);
            }
            userRepository.save(user);

            return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"message\":\"Password has been reset successfully. You can now login with your new password.\"}");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Error resetting password: " + e.getMessage().replace("\"", "'") + "\"}");
        }
    }
}

