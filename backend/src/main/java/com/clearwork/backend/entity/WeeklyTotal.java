package com.clearwork.backend.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.time.LocalDate;

@Entity
@Table(name = "weekly_totals")
public class WeeklyTotal {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User user;

    private LocalDate weekStartDate;
    private int meetingMinutes = 0;
    private int afterHoursMinutes = 0;
    private int workloadScore = 100;

    // getters & setters
    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getWeekStartDate() { return weekStartDate; }
    public void setWeekStartDate(LocalDate d) { this.weekStartDate = d; }
    public int getMeetingMinutes() { return meetingMinutes; }
    public void setMeetingMinutes(int m) { this.meetingMinutes = m; }
    public int getAfterHoursMinutes() { return afterHoursMinutes; }
    public void setAfterHoursMinutes(int m) { this.afterHoursMinutes = m; }
    public int getWorkloadScore() { return workloadScore; }
    public void setWorkloadScore(int s) { this.workloadScore = s; }
}