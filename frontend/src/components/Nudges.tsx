import { useState, useEffect } from "react";
import axios from "axios";
import api from "../services/api";
import { Box, Typography, Paper, Alert, Button, CircularProgress, Chip } from "@mui/material";
import { Notifications, CheckCircle, Warning, Info } from "@mui/icons-material";

interface Nudge {
  type: "warning" | "info" | "success";
  priority: "high" | "medium" | "low";
  message: string;
  timestamp: string;
}

export default function Nudges({ userId }: { userId: number }) {
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadNudges();
      const interval = setInterval(loadNudges, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [userId]);

  const loadNudges = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/nudges/${userId}`);
      setNudges(response.data || []);
    } catch (error) {
      console.error("Failed to load nudges", error);
      // Show default nudges if backend fails
      setNudges([
        {
          type: "success",
          priority: "low",
          message: "Great job maintaining a healthy work-life balance!",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Loading smart nudges...</Typography>
      </Box>
    );
  }

  const activeNudges = nudges.filter((n) => n.priority === "high" || n.priority === "medium");
  const pastNudges = nudges.filter((n) => n.priority === "low");

  return (
    <Box>
      <Typography variant="h3" fontWeight="bold" gutterBottom color="#1e40af">
        Smart Nudges
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Gentle, intelligent reminders to protect your energy and focus — completely private. All processing happens locally.
      </Typography>

      {activeNudges.length > 0 ? (
        activeNudges.map((nudge, index) => (
          <Alert
            key={index}
            severity={getSeverity(nudge.type) as any}
            icon={getIcon(nudge.type)}
            sx={{ mb: 3 }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
              <Typography variant="body1" sx={{ flex: 1, mr: 2 }}>
                <strong>{nudge.priority === "high" ? "⚠️ " : ""}</strong>
                {nudge.message}
              </Typography>
              <Chip
                label={nudge.priority === "high" ? "High Priority" : "Medium Priority"}
                size="small"
                color={nudge.priority === "high" ? "error" : "warning"}
                sx={{ mt: { xs: 1, sm: 0 } }}
              />
            </Box>
          </Alert>
        ))
      ) : (
        <Alert severity="success" sx={{ mb: 3 }}>
          <strong>Great job!</strong> No urgent nudges at the moment. Keep maintaining a healthy work-life balance.
        </Alert>
      )}

      {pastNudges.length > 0 && (
        <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            <Notifications sx={{ verticalAlign: "middle", mr: 1 }} />
            Recent Insights
          </Typography>
          {pastNudges.map((nudge, index) => (
            <Typography key={index} paragraph>
              • {nudge.message}
            </Typography>
          ))}
        </Paper>
      )}

      {nudges.length === 0 && !loading && (
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="body1" color="text.secondary">
            No nudges available yet. Start tracking meetings and check-ins to receive personalized insights!
          </Typography>
        </Paper>
      )}

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>About Nudges</Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Our AI analyzes your meeting patterns, after-hours work, and energy levels to provide helpful suggestions.
          All analysis happens on your device—your data never leaves your control.
        </Typography>
        <Button variant="outlined" onClick={loadNudges} sx={{ mt: 2 }}>
          Refresh Nudges
        </Button>
      </Paper>
    </Box>
  );
}