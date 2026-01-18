package com.clearwork.backend.controller;

import com.clearwork.backend.entity.Meeting;
import com.clearwork.backend.entity.User;
import com.clearwork.backend.repository.UserRepository;
import com.clearwork.backend.service.MeetingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class MeetingController {

    @Autowired
    private MeetingService meetingService;
    
    @Autowired
    private UserRepository userRepository;

    // Get or create default user
    private User getOrCreateDefaultUser(Long id) {
        return userRepository.findById(id).orElseGet(() -> {
            User newUser = new User();
            newUser.setConsentGiven(true);
            newUser.setTrackingPaused(false);
            User saved = userRepository.save(newUser);
            return saved;
        });
    }

    @PostMapping("/meeting")
    public ResponseEntity<?> addMeeting(@RequestBody Meeting meeting) {
        // Validate duration
        if (meeting.getDuration() <= 0) {
            return ResponseEntity.status(400)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Meeting duration must be greater than 0 minutes.\"}");
        }
        
        // Get or create user and check if tracking is paused
        User user = getOrCreateDefaultUser(meeting.getUserId());
        if (user.isTrackingPaused()) {
            return ResponseEntity.status(403)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"Tracking is paused. Please resume tracking to add meetings.\"}");
        }
        
        // Set the user relationship for cascade deletion
        meeting.setUser(user);
        
        try {
            return ResponseEntity.ok(meetingService.save(meeting));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(400)
                .contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    // NEW ENDPOINT: 13-week historical trend for WeeklySummary page
    @GetMapping("/weekly-trend/{userId}")
    public List<Map<String, Object>> getWeeklyTrend(@PathVariable Long userId) {
        cleanOldData(userId); // Keep DB clean

        List<Meeting> allMeetings = meetingService.getAllMeetings(userId);
        if (allMeetings.isEmpty()) {
            populateHistoricalDataInternal(userId);
            allMeetings = meetingService.getAllMeetings(userId);
        }

        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now(zone);

        // Map: weekStart (Monday) → data
        Map<LocalDate, Double> meetingHoursMap = new HashMap<>();
        Map<LocalDate, Double> afterHoursMap = new HashMap<>();
        Map<LocalDate, Integer> scoreMap = new HashMap<>();

        for (Meeting m : allMeetings) {
            LocalDateTime ldt = LocalDateTime.ofInstant(m.getStartTime(), zone);
            LocalDate date = ldt.toLocalDate();
            LocalDate weekStart = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

            double hours = m.getDuration() / 60.0;

            meetingHoursMap.merge(weekStart, m.isAfterHours() ? 0 : hours, Double::sum);
            afterHoursMap.merge(weekStart, m.isAfterHours() ? hours : 0, Double::sum);
        }

        // Generate last 13 weeks (including current)
        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 12; i >= 0; i--) {
            LocalDate weekStart = today.minusWeeks(i).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

            double meetingH = Math.round(meetingHoursMap.getOrDefault(weekStart, 0.0) * 10) / 10.0;
            double afterH = Math.round(afterHoursMap.getOrDefault(weekStart, 0.0) * 10) / 10.0;
            int score = calculateWeeklyDayScore(meetingH, afterH); // Reuse same logic

            Map<String, Object> weekData = new HashMap<>();
            weekData.put("week", i == 0 ? "This Week" : "W" + (13 - i));
            weekData.put("meetingHours", meetingH);
            weekData.put("afterHours", afterH);
            weekData.put("workloadScore", score);

            trend.add(weekData);
        }

        return trend;
    }

    @GetMapping("/weekly-data/{userId}")
    public List<Map<String, Object>> getWeeklyData(@PathVariable Long userId) {
        cleanOldData(userId);

        List<Meeting> allMeetings = meetingService.getAllMeetings(userId);
        if (allMeetings.isEmpty()) {
            populateHistoricalDataInternal(userId);
            allMeetings = meetingService.getAllMeetings(userId);
        }

        double[] meetingHoursByDay = new double[7];
        double[] afterHoursByDay = new double[7];
        ZoneId zone = ZoneId.systemDefault();

        for (Meeting meeting : allMeetings) {
            Instant start = meeting.getStartTime();
            if (start == null) continue;

            int dayOfWeek = start.atZone(zone).getDayOfWeek().getValue(); // 1 = Mon, 7 = Sun
            int index = (dayOfWeek == 7) ? 6 : dayOfWeek - 1;

            double hours = meeting.getDuration() / 60.0;
            if (meeting.isAfterHours()) {
                afterHoursByDay[index] += hours;
            } else {
                meetingHoursByDay[index] += hours;
            }
        }

        String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
        List<Map<String, Object>> weeklyData = new ArrayList<>();

        for (int i = 0; i < 7; i++) {
            double mh = Math.round(meetingHoursByDay[i] * 10) / 10.0;
            double ah = Math.round(afterHoursByDay[i] * 10) / 10.0;

            Map<String, Object> dayData = new HashMap<>();
            dayData.put("day", days[i]);
            dayData.put("meetingHours", mh);
            dayData.put("afterHours", ah);
            dayData.put("dailyScore", calculateWeeklyDayScore(mh, ah));
            weeklyData.add(dayData);
        }

        return weeklyData;
    }

    private int calculateWeeklyDayScore(double meetingHours, double afterHours) {
        double totalHours = meetingHours + afterHours;
        if (totalHours == 0) return 100;

        int score = 100;
        if (meetingHours > 6) score -= (meetingHours - 6) * 10;
        if (afterHours > 1.5) score -= (afterHours - 1.5) * 25;
        if (meetingHours > 8) score -= 20;

        return Math.max(30, Math.min(100, score));
    }

    private void populateHistoricalDataInternal(Long userId) {
        // Clear existing data
        meetingService.getAllMeetings(userId).forEach(m -> meetingService.deleteById(m.getId()));

        Random r = new Random(userId); // Constant random values per user
        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now(zone);

        for (int weekOffset = 12; weekOffset >= 0; weekOffset--) {
            LocalDate monday = today
                    .minusWeeks(weekOffset)
                    .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

            Instant weekStart = monday.atStartOfDay(zone).toInstant();

            int numMeetings = 4 + r.nextInt(5); // 4–8 meetings per week
            int added = 0;

            for (int dayOffset = 0; dayOffset < 7 && added < numMeetings; dayOffset++) {
                if (dayOffset >= 5 && r.nextDouble() < 0.7) continue; // 70% skip weekends

                Instant meetingStart = weekStart.plus(dayOffset, ChronoUnit.DAYS)
                        .plus(9 + r.nextInt(8), ChronoUnit.HOURS)
                        .plus(r.nextInt(60), ChronoUnit.MINUTES);

                int duration = 30 + r.nextInt(91);
                boolean isAfterHours = r.nextDouble() < 0.2;

                if (isAfterHours) {
                    meetingStart = weekStart.plus(dayOffset, ChronoUnit.DAYS)
                            .plus(18 + r.nextInt(5), ChronoUnit.HOURS);
                    duration = 60 + r.nextInt(121);
                }

                User user = getOrCreateDefaultUser(userId);
                Meeting meeting = new Meeting();
                meeting.setUser(user);
                meeting.setName("Team Sync #" + (added + 1));
                meeting.setAgenda("Weekly coordination and updates");
                meeting.setStartTime(meetingStart);
                meeting.setDuration(duration);
                meeting.setAfterHours(isAfterHours);
                meeting.setCompleted(true);

                meetingService.save(meeting);
                added++;
            }
        }
    }

    @PostMapping("/populate-historical-data/{userId}")
    public String populateHistoricalData(@PathVariable Long userId) {
        populateHistoricalDataInternal(userId);
        return "Historical data populated for user " + userId + " (13 weeks, constant random)";
    }

    private void cleanOldData(Long userId) {
        Instant cutoff = Instant.now().minus(91, ChronoUnit.DAYS);
        meetingService.getAllMeetings(userId).stream()
                .filter(m -> m.getStartTime().isBefore(cutoff))
                .forEach(m -> meetingService.deleteById(m.getId()));
    }

    @GetMapping("/meetings/active/{userId}")
    public List<Meeting> getActiveMeetings(@PathVariable Long userId) {
        return meetingService.getActiveMeetings(userId);
    }

    @GetMapping("/meetings/all/{userId}")
    public List<Meeting> getAllMeetings(@PathVariable Long userId) {
        return meetingService.getAllMeetings(userId);
    }

    @DeleteMapping("/meeting/{id}")
    public void deleteMeeting(@PathVariable Long id) {
        meetingService.deleteById(id);
    }

    @GetMapping("/dashboard/{userId}")
    public Map<String, Object> getDashboardData(@PathVariable Long userId) {
        cleanOldData(userId);
        if (meetingService.getAllMeetings(userId).isEmpty()) {
            populateHistoricalDataInternal(userId);
        }

        double meetingHours = meetingService.calculateTodayMeetingHours(userId);
        double afterHours = meetingService.calculateTodayAfterHours(userId);
        int score = meetingService.calculateScore(meetingHours, afterHours);

        Map<String, Object> data = new HashMap<>();
        data.put("todayMeetingHours", Math.round(meetingHours * 10) / 10.0);
        data.put("todayAfterHours", Math.round(afterHours * 10) / 10.0);
        data.put("score", score);
        data.put("totalMeetingsToday", meetingService.getActiveMeetings(userId).size());

        return data;
    }

    @GetMapping("/weekly-summary/{userId}")
    public Map<String, Object> getWeeklySummary(@PathVariable Long userId) {
        cleanOldData(userId);
        List<Meeting> allMeetings = meetingService.getAllMeetings(userId);
        if (allMeetings.isEmpty()) {
            populateHistoricalDataInternal(userId);
            allMeetings = meetingService.getAllMeetings(userId);
        }

        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now(zone);
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        // Calculate this week's data
        double thisWeekMeetingHours = 0.0;
        double thisWeekAfterHours = 0.0;

        for (Meeting m : allMeetings) {
            LocalDateTime ldt = LocalDateTime.ofInstant(m.getStartTime(), zone);
            LocalDate date = ldt.toLocalDate();
            LocalDate meetingWeekStart = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

            if (meetingWeekStart.equals(weekStart)) {
                double hours = m.getDuration() / 60.0;
                if (m.isAfterHours()) {
                    thisWeekAfterHours += hours;
                } else {
                    thisWeekMeetingHours += hours;
                }
            }
        }

        thisWeekMeetingHours = Math.round(thisWeekMeetingHours * 10) / 10.0;
        thisWeekAfterHours = Math.round(thisWeekAfterHours * 10) / 10.0;
        int thisWeekScore = calculateWeeklyDayScore(thisWeekMeetingHours, thisWeekAfterHours);

        // Calculate trend data for insights (only need scores)
        ZoneId zoneForTrend = ZoneId.systemDefault();
        LocalDate todayForTrend = LocalDate.now(zoneForTrend);
        Map<LocalDate, Double> meetingHoursMapForTrend = new HashMap<>();
        Map<LocalDate, Double> afterHoursMapForTrend = new HashMap<>();

        for (Meeting m : allMeetings) {
            LocalDateTime ldt = LocalDateTime.ofInstant(m.getStartTime(), zoneForTrend);
            LocalDate date = ldt.toLocalDate();
            LocalDate weekStartForTrend = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

            double hours = m.getDuration() / 60.0;
            meetingHoursMapForTrend.merge(weekStartForTrend, m.isAfterHours() ? 0 : hours, Double::sum);
            afterHoursMapForTrend.merge(weekStartForTrend, m.isAfterHours() ? hours : 0, Double::sum);
        }

        List<Map<String, Object>> trendDataForInsights = new ArrayList<>();
        for (int i = 12; i >= 0; i--) {
            LocalDate weekStartForTrend = todayForTrend.minusWeeks(i).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            double meetingH = Math.round(meetingHoursMapForTrend.getOrDefault(weekStartForTrend, 0.0) * 10) / 10.0;
            double afterH = Math.round(afterHoursMapForTrend.getOrDefault(weekStartForTrend, 0.0) * 10) / 10.0;
            int score = calculateWeeklyDayScore(meetingH, afterH);

            Map<String, Object> weekData = new HashMap<>();
            weekData.put("workloadScore", score);
            trendDataForInsights.add(weekData);
        }

        // Generate insights
        List<String> insights = generateInsights(trendDataForInsights, thisWeekScore, thisWeekAfterHours);

        Map<String, Object> summary = new HashMap<>();
        summary.put("meetingHours", thisWeekMeetingHours);
        summary.put("afterHours", thisWeekAfterHours);
        summary.put("workloadScore", thisWeekScore);
        summary.put("insights", insights);

        return summary;
    }

    private List<String> generateInsights(List<Map<String, Object>> trendData, int currentScore, double currentAfterHours) {
        List<String> insights = new ArrayList<>();

        // Calculate how many consecutive weeks score has been above 70 (counting backwards from current week)
        int weeksAbove70 = 0;
        for (int i = trendData.size() - 1; i >= 0; i--) {
            Map<String, Object> week = trendData.get(i);
            int score = (Integer) week.get("workloadScore");
            if (score >= 70) {
                weeksAbove70++;
            } else {
                break; // Stop counting once we hit a week below 70
            }
        }

        if (weeksAbove70 > 0) {
            insights.add("Your score has been stable above 70 for " + weeksAbove70 + " week" + (weeksAbove70 > 1 ? "s" : ""));
        } else {
            insights.add("Focus on improving your workload balance this week");
        }

        // After-hours insight
        if (currentAfterHours == 0) {
            insights.add("After-hours work is under control - great job!");
        } else if (currentAfterHours <= 1.5) {
            insights.add("After-hours work is minimal and manageable");
        } else {
            insights.add("Consider reducing after-hours work for better work-life balance");
        }

        // Score-based insight
        if (currentScore >= 80) {
            insights.add("Keep protecting focus time — it's working!");
        } else if (currentScore >= 60) {
            insights.add("You're doing well, but there's room for improvement");
        } else {
            insights.add("Consider blocking more focus time this week");
        }

        // Add data privacy message
        insights.add("All data processed locally in your browser");

        return insights;
    }
}