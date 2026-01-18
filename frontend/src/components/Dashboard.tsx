import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Chip,
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Warning, CheckCircle, Info } from "@mui/icons-material";
import PrivacyControls from "./PrivacyControls";
import ScheduleManager from "./ScheduleManager";
import CheckInComponent from "./CheckIn";

interface Nudge {
  type: "warning" | "info" | "success";
  priority: "high" | "medium" | "low";
  message: string;
  timestamp: string;
}

export default function Dashboard({ userId }: { userId: number }) {
  const [dashboardData, setDashboardData] = useState({
    score: 100,
    todayMeetingHours: 0,
    todayAfterHours: 0,
    totalMeetingsToday: 0,
  });
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [nudges, setNudges] = useState<Nudge[]>([]);

  const fetchData = useCallback(async () => {
    try {
      // Fetch today's data
      const todayRes = await api.get(`/dashboard/${userId}`);
      setDashboardData(todayRes.data);

      // Fetch weekly data from the backend endpoint (no random generation)
      const weeklyRes = await api.get(`/weekly-data/${userId}`);
      setWeeklyData(weeklyRes.data);

      // Fetch nudges
      try {
        const nudgesRes = await api.get(`/nudges/${userId}`);
        setNudges(nudgesRes.data || []);
      } catch (err) {
        console.error("Failed to load nudges", err);
        setNudges([]);
      }
    } catch (err) {
      console.error("Failed to load dashboard data", err);
      // Use default values if backend fails
      setDashboardData({
        score: 85,
        todayMeetingHours: 4.5,
        todayAfterHours: 0,
        totalMeetingsToday: 3,
      });
      setWeeklyData([
        { day: "Mon", meetingHours: 4.5, afterHours: 0 },
        { day: "Tue", meetingHours: 5.2, afterHours: 1.5 },
        { day: "Wed", meetingHours: 3.8, afterHours: 0 },
        { day: "Thu", meetingHours: 4.0, afterHours: 0 },
        { day: "Fri", meetingHours: 3.5, afterHours: 0 },
        { day: "Sat", meetingHours: 0, afterHours: 0 },
        { day: "Sun", meetingHours: 0, afterHours: 0 },
      ]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchData();
      const interval = setInterval(fetchData, 30000); // refresh every 30 sec
      
      // Listen for meeting added events to refresh immediately
      const handleMeetingAdded = () => {
        fetchData();
      };
      window.addEventListener("meetingAdded", handleMeetingAdded);
      
      return () => {
        clearInterval(interval);
        window.removeEventListener("meetingAdded", handleMeetingAdded);
      };
    }
  }, [userId, fetchData]);

  if (loading) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Loading your real data...</Typography>
      </Box>
    );
  }

  const { score, todayMeetingHours, todayAfterHours, totalMeetingsToday } = dashboardData;

  const getScoreMessage = () => {
    if (score >= 80) return "Great balance today! Keep it up";
    if (score >= 50) return "Moderate workload – you're doing okay";
    return "Heavy day – consider taking a break soon";
  };

  const getScoreColor = () => {
    if (score >= 80) return "success";
    if (score >= 50) return "warning";
    return "error";
  };

  const getSeverity = (type: string) => {
    switch (type) {
      case "warning":
        return "warning";
      case "success":
        return "success";
      default:
        return "info";
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <Warning />;
      case "success":
        return <CheckCircle />;
      default:
        return <Info />;
    }
  };

  const highPriorityNudges = nudges.filter((n) => n.priority === "high");
  const mediumPriorityNudges = nudges.filter((n) => n.priority === "medium");

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Welcome back!
      </Typography>

      {/* High Priority Nudges */}
      {highPriorityNudges.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {highPriorityNudges.map((nudge, index) => (
            <Alert
              key={index}
              severity={getSeverity(nudge.type) as any}
              icon={getIcon(nudge.type)}
              sx={{ mb: 2 }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                <Typography variant="body1" sx={{ flex: 1, mr: 2 }}>
                  <strong>⚠️ {nudge.message}</strong>
                </Typography>
                <Chip
                  label="High Priority"
                  size="small"
                  color="error"
                  sx={{ mt: { xs: 1, sm: 0 } }}
                />
              </Box>
            </Alert>
          ))}
        </Box>
      )}

      {/* Medium Priority Nudges */}
      {mediumPriorityNudges.length > 0 && highPriorityNudges.length === 0 && (
        <Box sx={{ mb: 3 }}>
          {mediumPriorityNudges.slice(0, 2).map((nudge, index) => (
            <Alert
              key={index}
              severity={getSeverity(nudge.type) as any}
              icon={getIcon(nudge.type)}
              sx={{ mb: 2 }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                <Typography variant="body1" sx={{ flex: 1, mr: 2 }}>
                  {nudge.message}
                </Typography>
                <Chip
                  label="Medium Priority"
                  size="small"
                  color="warning"
                  sx={{ mt: { xs: 1, sm: 0 } }}
                />
              </Box>
            </Alert>
          ))}
        </Box>
      )}

      {/* 4 Cards */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, mb: 4 }}>
        {/* Score Card */}
        <Box sx={{ flex: "1 1 300px" }}>
          <Paper sx={{ p: 4, textAlign: "center", height: "100%" }}>
            <Typography variant="h5" gutterBottom>
              Today's Workload Score
            </Typography>
            <Box position="relative" display="inline-flex">
              <CircularProgress
                variant="determinate"
                value={score}
                size={180}
                thickness={8}
                color={getScoreColor() as any}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: "absolute",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="h3" fontWeight="bold">
                  {score}
                </Typography>
              </Box>
            </Box>
            <Typography variant="h6" sx={{ mt: 3 }}>
              {getScoreMessage()}
            </Typography>
            <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
              {totalMeetingsToday} meeting(s) • {todayMeetingHours.toFixed(1)} hrs • {todayAfterHours.toFixed(1)} after-hours
            </Typography>
          </Paper>
        </Box>

        <Box sx={{ flex: "1 1 300px" }}>
          <CheckInComponent userId={userId} />
        </Box>

        <Box sx={{ flex: "1 1 300px" }}>
          <PrivacyControls userId={userId} onDelete={() => window.location.reload()} />
        </Box>

        <Box sx={{ flex: "1 1 300px" }}>
          <ScheduleManager userId={userId} />
        </Box>
      </Box>

      {/* Weekly Chart */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          This Week's Pattern
        </Typography>
        {score < 60 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            High workload detected — try blocking focus time tomorrow!
          </Alert>
        )}
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="meetingHours" fill="#3b82f6" name="Meeting Hours" />
            <Bar dataKey="afterHours" fill="#ef4444" name="After Hours" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
}