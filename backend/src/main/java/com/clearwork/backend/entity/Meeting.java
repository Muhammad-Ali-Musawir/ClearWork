package com.clearwork.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.Check;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.time.Instant;

@Entity
@Table(name = "meetings")
@Check(constraints = "duration > 0")
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private User user;
    
    private String name;
    private String agenda;
    private Instant startTime;
    
    @Column(name = "duration", nullable = false)
    private int duration;
    
    private boolean afterHours;
    private boolean completed = false;

    // === GETTERS & SETTERS (manual, no Lombok) ===
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    // Transient field for JSON serialization/deserialization
    @Transient
    private Long userId;

    public Long getUserId() { 
        return user != null ? user.getId() : userId; 
    }
    public void setUserId(Long userId) { 
        this.userId = userId;
    }

    @JsonIgnore
    public User getUser() { return user; }
    public void setUser(User user) { 
        this.user = user;
        if (user != null) {
            this.userId = user.getId();
        }
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAgenda() { return agenda; }
    public void setAgenda(String agenda) { this.agenda = agenda; }

    public Instant getStartTime() { return startTime; }
    public void setStartTime(Instant startTime) { this.startTime = startTime; }

    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }

    public boolean isAfterHours() { return afterHours; }
    public void setAfterHours(boolean afterHours) { this.afterHours = afterHours; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}