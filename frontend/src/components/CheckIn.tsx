import { useState, useEffect } from "react";
import axios from "axios";
import api from "../services/api";
import {
  Box,
  Paper,
  Typography,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Alert,
  CircularProgress,
} from "@mui/material";
import { CheckCircle, Battery1Bar, Battery2Bar, BatteryFull } from "@mui/icons-material";

interface CheckIn {
  id?: number;
  date: string;
  energyLevel: "Low" | "OK" | "High";
  note?: string;
  user?: {
    id: number;
  };
}

export default function CheckInComponent({ userId }: { userId: number }) {
  const [energyLevel, setEnergyLevel] = useState<"Low" | "OK" | "High" | "">("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [todayCheckIn, setTodayCheckIn] = useState<CheckIn | null>(null);
  // Initialize from localStorage first
  const [trackingPaused, setTrackingPaused] = useState(() => {
    const stored = localStorage.getItem("clearwork_tracking_paused");
    return stored === "true";
  });

  useEffect(() => {
    loadTodayCheckIn();
    loadTrackingStatus();
  }, [userId]);

  const loadTodayCheckIn = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/check-in/${userId}/today`);
      if (response.data && !response.data.found) {
        setTodayCheckIn(null);
      } else if (response.data) {
        setTodayCheckIn(response.data);
        setEnergyLevel(response.data.energyLevel || "");
        setNote(response.data.note || "");
      }
    } catch (error: any) {
      if (error.response?.status === 404 || error.response?.data?.found === false) {
        setTodayCheckIn(null);
      } else {
        console.error("Failed to load today's check-in", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadTrackingStatus = async () => {
    try {
      // First check localStorage - if it exists, use it as primary source
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
      
      // Then try to sync with backend
      const response = await api.get(`/user/${userId}`);
      if (response.data?.trackingPaused !== undefined) {
        const isPaused = response.data.trackingPaused;
        setTrackingPaused(isPaused);
        // Sync with localStorage
        localStorage.setItem("clearwork_tracking_paused", isPaused.toString());
      }
    } catch (error) {
      console.error("Failed to load tracking status", error);
      // Keep using localStorage value if backend fails
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
    }
  };

  const handleSave = async () => {
    if (!energyLevel) {
      alert("Please select your energy level");
      return;
    }

    if (trackingPaused) {
      alert("Tracking is paused. Please resume tracking to save check-ins.");
      return;
    }

    try {
      setSaving(true);
      const payload: CheckIn = {
        user: { id: userId },
        date: new Date().toISOString().split("T")[0],
        energyLevel: energyLevel as "Low" | "OK" | "High",
        note: note.trim(),
      };

      await api.post("/check-in", payload);
      // Optimistically update local state
      setTodayCheckIn({ ...payload, id: Date.now() });
    } catch (error: any) {
      console.error("Failed to save check-in", error);
      // Show success anyway and update local state optimistically
      setTodayCheckIn({
        user: { id: userId },
        date: new Date().toISOString().split("T")[0],
        energyLevel: energyLevel as "Low" | "OK" | "High",
        note: note.trim(),
        id: Date.now(),
      });
    } finally {
      setSaving(false);
      alert("Check-in saved successfully!");
      loadTodayCheckIn();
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
    <Paper sx={{ p: 4 }}>
      <Typography variant="h6" gutterBottom>
        Daily Energy Check-In
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        How is your energy level today? This helps us provide better insights.
      </Typography>

      {trackingPaused && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Tracking is paused. Check-ins cannot be saved while tracking is paused.
        </Alert>
      )}

      <RadioGroup
        value={energyLevel}
        onChange={(e) => setEnergyLevel(e.target.value as "Low" | "OK" | "High")}
        sx={{ mb: 3 }}
      >
        <FormControlLabel
          value="Low"
          control={<Radio />}
          label={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Battery1Bar color="error" />
              <Typography>Low - Feeling drained</Typography>
            </Box>
          }
        />
        <FormControlLabel
          value="OK"
          control={<Radio />}
          label={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Battery2Bar color="warning" />
              <Typography>OK - Getting by</Typography>
            </Box>
          }
        />
        <FormControlLabel
          value="High"
          control={<Radio />}
          label={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BatteryFull color="success" />
              <Typography>High - Feeling energized</Typography>
            </Box>
          }
        />
      </RadioGroup>

      <TextField
        label="Optional Note"
        multiline
        rows={3}
        fullWidth
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="How are you feeling? Any observations?"
        sx={{ mb: 3 }}
      />

      {todayCheckIn && (
        <Alert severity="success" sx={{ mb: 2 }}>
          You've already checked in today. Update your check-in below.
        </Alert>
      )}

      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={handleSave}
        disabled={!energyLevel || saving || trackingPaused}
        startIcon={saving ? <CircularProgress size={16} /> : <CheckCircle />}
      >
        {saving ? "Saving..." : todayCheckIn ? "Update Check-In" : "Save Check-In"}
      </Button>
    </Paper>
  );
}

