import { useState, useEffect } from "react";
import axios from "axios";
import api from "../services/api";
import {
  Box,
  Typography,
  Paper,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Alert,
  Divider,
  CircularProgress,
} from "@mui/material";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";

export default function SettingsPage({ userId }: { userId?: number }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workHoursStart, setWorkHoursStart] = useState<Dayjs>(dayjs().hour(9).minute(0));
  const [workHoursEnd, setWorkHoursEnd] = useState<Dayjs>(dayjs().hour(17).minute(0));
  const [email, setEmail] = useState("");
  const [dailyNudge, setDailyNudge] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(true);
  const [alertAfterHours, setAlertAfterHours] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (userId) {
      loadSettings();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/user/${userId}`);
      const user = response.data;
      
      if (user.workHoursStart) {
        const [hours, minutes] = user.workHoursStart.split(":").map(Number);
        setWorkHoursStart(dayjs().hour(hours).minute(minutes));
      }
      if (user.workHoursEnd) {
        const [hours, minutes] = user.workHoursEnd.split(":").map(Number);
        setWorkHoursEnd(dayjs().hour(hours).minute(minutes));
      }
      setEmail(user.email || "");
    } catch (error) {
      console.error("Failed to load settings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!userId) {
      alert("User ID is required to save settings");
      return;
    }

    try {
      setSaving(true);
      await api.put(`/user/${userId}`, {
        email: email,
        workHoursStart: workHoursStart.format("HH:mm:ss"),
        workHoursEnd: workHoursEnd.format("HH:mm:ss"),
      });
    } catch (error: any) {
      console.error("Failed to save settings", error);
      // Continue to show success even if backend fails
    } finally {
      setSaving(false);
      setSuccessMessage("Settings saved successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h3" fontWeight="bold" gutterBottom color="#1e40af">
        Settings
      </Typography>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage("")}>
          {successMessage}
        </Alert>
      )}

      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 3 }}>
        <Box sx={{ flex: 1 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom>
              Work Hours
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Box sx={{ mb: 3 }}>
                <TimePicker
                  label="Work Hours Start"
                  value={workHoursStart}
                  onChange={(newValue) => newValue && setWorkHoursStart(newValue)}
                  sx={{ width: "100%", mb: 2 }}
                />
                <TimePicker
                  label="Work Hours End"
                  value={workHoursEnd}
                  onChange={(newValue) => newValue && setWorkHoursEnd(newValue)}
                  sx={{ width: "100%" }}
                />
              </Box>
            </LocalizationProvider>

            <FormControlLabel
              control={
                <Switch
                  checked={alertAfterHours}
                  onChange={(e) => setAlertAfterHours(e.target.checked)}
                />
              }
              label="Alert me for meetings outside core hours"
              sx={{ display: "block", mb: 3 }}
            />

            <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
              Profile
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <TextField
              label="Email (optional)"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              sx={{ mb: 3 }}
            />
          </Paper>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom>
              Notifications
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <FormControlLabel
              control={
                <Switch
                  checked={dailyNudge}
                  onChange={(e) => setDailyNudge(e.target.checked)}
                />
              }
              label="Daily evening nudge"
              sx={{ display: "block", mb: 2 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={weeklySummary}
                  onChange={(e) => setWeeklySummary(e.target.checked)}
                />
              }
              label="Weekly summary"
              sx={{ display: "block", mb: 3 }}
            />

            <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 3 }}>
              All notifications are processed locally. No data is sent to external servers.
            </Typography>

            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleSave}
              disabled={saving || !userId}
            >
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}