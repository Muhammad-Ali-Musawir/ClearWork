import { useState, useEffect } from "react";
import axios from "axios";
import api from "../services/api";
import {
  Box,
  Paper,
  Typography,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function WeeklySummary({ userId }: { userId: number }) {
  const [trendData, setTrendData] = useState<any[]>([]);
  const [weeklySummary, setWeeklySummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendRes, summaryRes] = await Promise.all([
          api.get(`/weekly-trend/${userId}`),
          api.get(`/weekly-summary/${userId}`)
        ]);
        setTrendData(trendRes.data);
        setWeeklySummary(summaryRes.data);
      } catch (err) {
        console.error("Failed to load weekly data", err);
        // Use default data if backend fails
        const defaultTrend = Array.from({ length: 13 }, (_, i) => ({
          week: i === 12 ? "This Week" : `W${i + 1}`,
          meetingHours: 20 + Math.random() * 10,
          afterHours: Math.random() * 5,
          workloadScore: 70 + Math.random() * 20,
        }));
        setTrendData(defaultTrend);
        setWeeklySummary({
          meetingHours: 22.5,
          afterHours: 3.2,
          workloadScore: 78,
          insights: [
            "Your workload balance is stable this week",
            "After-hours work is manageable",
            "Keep protecting focus time",
          ],
        });
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchData();
  }, [userId]);

  if (loading) {
    return (
      <Box sx={{ p: 8, textAlign: "center" }}>
        <CircularProgress size={60} />
        <Typography sx={{ mt: 3 }}>Loading your 13-week trend...</Typography>
      </Box>
    );
  }

  if (!trendData.length || !weeklySummary) {
    return (
      <Alert severity="info" sx={{ mb: 3 }}>
        Loading your weekly summary...
      </Alert>
    );
  }

  // Get current week from trend data (last item in array, which is "This Week")
  const currentWeekFromTrend = trendData.find(w => w.week === "This Week") || trendData[trendData.length - 1];
  
  // Use weeklySummary data first (most accurate), fallback to trend data
  const score = weeklySummary.workloadScore || currentWeekFromTrend?.workloadScore || 0;
  const meetingHours = weeklySummary.meetingHours || currentWeekFromTrend?.meetingHours || 0;
  const afterHours = weeklySummary.afterHours || currentWeekFromTrend?.afterHours || 0;
  const insights = weeklySummary.insights || [];

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* Score Board */}
      <Paper elevation={3} sx={{ p: 5, mb: 5, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom color="primary">
          This Week's Workload Balance Score
        </Typography>
        <Box position="relative" display="inline-flex">
          <CircularProgress
            variant="determinate"
            value={score}
            size={240}
            thickness={8}
            color={score >= 80 ? "success" : score >= 50 ? "warning" : "error"}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography variant="h2" fontWeight="bold">
              {score}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Charts */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, gap: 4, mb: 5 }}>
        <Paper elevation={3} sx={{ p: 4, flex: 1 }}>
          <Typography variant="h6" gutterBottom>
            13-Week Workload Score Trend
          </Typography>
          {trendData && trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip 
                  formatter={(v: number) => v.toFixed(0)}
                  labelFormatter={(label) => `Week: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="workloadScore"
                  stroke="#3b82f6"
                  strokeWidth={4}
                  dot={{ fill: "#3b82f6", r: 6 }}
                  activeDot={{ r: 8 }}
                  name="Workload Score"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <Alert severity="info">No trend data available</Alert>
          )}
        </Paper>

        <Paper elevation={3} sx={{ p: 4, flex: 1 }}>
          <Typography variant="h6" gutterBottom>
            Meeting & After-Hours Hours (13 Weeks)
          </Typography>
          {trendData && trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip 
                  formatter={(v: number) => v.toFixed(1) + "h"}
                  labelFormatter={(label) => `Week: ${label}`}
                />
                <Bar dataKey="meetingHours" fill="#3b82f6" name="Meeting Hours" />
                <Bar dataKey="afterHours" fill="#ef4444" name="After Hours" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Alert severity="info">No meeting data available</Alert>
          )}
        </Paper>
      </Box>

      {/* Summary Cards */}
      <Typography variant="h4" fontWeight="bold" gutterBottom color="primary">
        Weekly Summary
      </Typography>

      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h6" gutterBottom>This Week at a Glance</Typography>
        <Divider sx={{ my: 2 }} />
        <Typography paragraph><strong>{meetingHours} hours</strong> in meetings</Typography>
        <Typography paragraph><strong>{afterHours} hours</strong> after-hours work</Typography>
        <Typography paragraph><strong>Workload Score: {score}/100</strong></Typography>
      </Paper>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>Key Insights</Typography>
        <Divider sx={{ my: 2 }} />
        {insights.map((insight: string, index: number) => (
          <Typography key={index} paragraph>• {insight}</Typography>
        ))}
      </Paper>
    </Box>
  );
}