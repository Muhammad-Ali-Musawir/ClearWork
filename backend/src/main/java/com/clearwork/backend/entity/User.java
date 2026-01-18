package com.clearwork.backend.entity;

import jakarta.persistence.*;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email = "";
    private String password = ""; // In production, this should be hashed
    private boolean consentGiven = false;
    private LocalTime workHoursStart = LocalTime.of(9, 0);
    private LocalTime workHoursEnd = LocalTime.of(17, 0);
    private boolean trackingPaused = false;
    private String resetToken = null;
    private LocalDateTime resetTokenExpiry = null;

    // getters & setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isConsentGiven() { return consentGiven; }
    public void setConsentGiven(boolean consentGiven) { this.consentGiven = consentGiven; }
    public LocalTime getWorkHoursStart() { return workHoursStart; }
    public void setWorkHoursStart(LocalTime start) { this.workHoursStart = start; }
    public LocalTime getWorkHoursEnd() { return workHoursEnd; }
    public void setWorkHoursEnd(LocalTime end) { this.workHoursEnd = end; }
    public boolean isTrackingPaused() { return trackingPaused; }
    public void setTrackingPaused(boolean paused) { this.trackingPaused = paused; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getResetToken() { return resetToken; }
    public void setResetToken(String resetToken) { this.resetToken = resetToken; }
    public LocalDateTime getResetTokenExpiry() { return resetTokenExpiry; }
    public void setResetTokenExpiry(LocalDateTime resetTokenExpiry) { this.resetTokenExpiry = resetTokenExpiry; }
}