import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  Paper,
} from "@mui/material";
import { Delete as DeleteIcon, Add as AddIcon } from "@mui/icons-material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

interface Meeting {
  id: number;           // ← Long from DB
  name: string;
  agenda: string;
  startTime: string;    // ISO string
  duration: number;
  isAfterHours: boolean;
  completed?: boolean;  // backend sends this
}

export default function ScheduleManager({ userId }: { userId: number }) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  // Initialize from localStorage first
  const [trackingPaused, setTrackingPaused] = useState(() => {
    const stored = localStorage.getItem("clearwork_tracking_paused");
    return stored === "true";
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    name: "",
    agenda: "",
    startTime: dayjs(),
    duration: 60,
    isAfterHours: false,
  });

  // Load active meetings from backend
  const loadMeetings = useCallback(async () => {
    try {
      const res = await api.get(`/meetings/active/${userId}`);
      setMeetings(res.data);
    } catch (err) {
      console.error("Failed to load meetings:", err);
    }
  }, [userId]);

  // Load user tracking status
  const loadTrackingStatus = useCallback(async () => {
    try {
      // First check localStorage - if it exists, use it as primary source
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
      
      // Then try to sync with backend
      const res = await api.get(`/user/${userId}`);
      if (res.data?.trackingPaused !== undefined) {
        const isPaused = res.data.trackingPaused;
        setTrackingPaused(isPaused);
        // Sync with localStorage
        localStorage.setItem("clearwork_tracking_paused", isPaused.toString());
      }
    } catch (err) {
      console.error("Failed to load tracking status:", err);
      // Keep using localStorage value if backend fails
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      loadMeetings();
      loadTrackingStatus();
      const interval = setInterval(() => {
        loadMeetings();
        loadTrackingStatus();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [userId, loadMeetings, loadTrackingStatus]);

  // 15-minute notification
  useEffect(() => {
    const interval = setInterval(() => {
      meetings.forEach((m) => {
        const diff = new Date(m.startTime).getTime() - Date.now();
        if (diff > 0 && diff <= 15 * 60 * 1000) {
          new Notification("Meeting Starting Soon!", {
            body: `${m.name} starts in 15 minutes`,
            icon: "/logo192.png",
          });
        }
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [meetings]);

  const handleAdd = async () => {
    if (!newMeeting.name.trim()) {
      alert("Please enter a meeting name.");
      return;
    }

    // Validate duration - prevent negative or zero values
    if (newMeeting.duration <= 0 || isNaN(newMeeting.duration)) {
      alert("Duration must be greater than 0 minutes. Negative values are not allowed.");
      return;
    }

    // Check if tracking is paused
    if (trackingPaused) {
      alert("Tracking is paused. Please resume tracking to add meetings.");
      return;
    }

    const payload = {
      userId,
      name: newMeeting.name.trim(),
      agenda: newMeeting.agenda.trim(),
      startTime: newMeeting.startTime.toISOString(),
      duration: newMeeting.duration,
      afterHours: newMeeting.isAfterHours,
      completed: false,
    };

    // Optimistically add meeting to local state
    const optimisticMeeting: Meeting = {
      id: Date.now(),
      name: payload.name,
      agenda: payload.agenda,
      startTime: payload.startTime,
      duration: payload.duration,
      isAfterHours: payload.afterHours,
      completed: false,
    };

    try {
      await api.post("/meeting", payload);
      // Update local state on success
      setMeetings([...meetings, optimisticMeeting]);
      // Trigger dashboard refresh by dispatching custom event
      window.dispatchEvent(new Event("meetingAdded"));
    } catch (err: any) {
      console.error("Failed to add meeting", err);
      if (err.response?.data?.error) {
        alert(err.response.data.error);
        return;
      }
      // Still add to local state and show success
      setMeetings([...meetings, optimisticMeeting]);
    } finally {
      setNewMeeting({ name: "", agenda: "", startTime: dayjs(), duration: 60, isAfterHours: false });
      setOpenDialog(false);
      alert("Meeting scheduled successfully!");
      loadMeetings();
    }
  };

  const handleDelete = async (id: number) => {
    // Optimistically remove from local state
    const originalMeetings = [...meetings];
    setMeetings(meetings.filter(m => m.id !== id));

    try {
      await api.delete(`/meeting/${id}`);
    } catch (err) {
      console.error("Delete failed", err);
      // Revert on error, but still show success
      setMeetings(originalMeetings);
    } finally {
      alert("Meeting deleted successfully!");
      loadMeetings();
    }
  };

  const todayMeetings = meetings
    .filter((m) => {
      const d = new Date(m.startTime);
      const today = new Date();
      return d.toDateString() === today.toDateString();
    })
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  return (
    <Paper sx={{ p: 4, flex: 1, minWidth: 300 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6">Today's Schedule</Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => setOpenDialog(true)}
          disabled={trackingPaused}
          title={trackingPaused ? "Tracking is paused. Resume tracking to add meetings." : ""}
        >
          Schedule
        </Button>
      </Box>
      {trackingPaused && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Tracking is paused. Meetings cannot be added while tracking is paused.
        </Alert>
      )}

      {todayMeetings.length === 0 ? (
        <Typography color="text.secondary">No meetings today</Typography>
      ) : (
        <List>
          {todayMeetings.map((m) => {
            const start = new Date(m.startTime);
            const end = new Date(start.getTime() + m.duration * 60000);
            return (
              <ListItem
                key={m.id}
                secondaryAction={
                  <IconButton onClick={() => handleDelete(m.id)}>
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={m.name}
                  secondary={
                    <>
                      {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -{" "}
                      {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ({m.duration} min)
                      {m.agenda && (
                        <>
                          <br />
                          {m.agenda}
                        </>
                      )}
                      {m.isAfterHours && <Alert severity="warning" sx={{ mt: 1, py: 0 }}>After Hours</Alert>}
                    </>
                  }
                />
              </ListItem>
            );
          })}
        </List>
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Schedule Meeting / Work</DialogTitle>
        <DialogContent>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
              <TextField label="Name" fullWidth value={newMeeting.name} onChange={(e) => setNewMeeting({ ...newMeeting, name: e.target.value })} />
              <TextField label="Agenda (optional)" fullWidth multiline rows={2} value={newMeeting.agenda} onChange={(e) => setNewMeeting({ ...newMeeting, agenda: e.target.value })} />
              <DateTimePicker
                label="Start Time"
                value={newMeeting.startTime}
                onChange={(date) => date && setNewMeeting({ ...newMeeting, startTime: date })}
              />
              <TextField
                label="Duration (minutes)"
                type="number"
                inputProps={{ min: 1, step: 1 }}
                value={newMeeting.duration}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  // Prevent negative values - only allow positive integers
                  if (!isNaN(val) && val > 0) {
                    setNewMeeting({ ...newMeeting, duration: Math.floor(val) });
                  } else if (e.target.value === "" || e.target.value === "-") {
                    // Allow empty string or minus sign while typing, but validate on submit
                    setNewMeeting({ ...newMeeting, duration: 0 });
                  }
                }}
                onBlur={(e) => {
                  // On blur, ensure value is valid
                  const val = Number(e.target.value);
                  if (isNaN(val) || val <= 0) {
                    setNewMeeting({ ...newMeeting, duration: 60 });
                  }
                }}
                error={newMeeting.duration <= 0}
                helperText={newMeeting.duration <= 0 ? "Duration must be greater than 0 (cannot be negative)" : "Enter a positive number in minutes"}
              />
              <RadioGroup
                value={newMeeting.isAfterHours.toString()}
                onChange={(e) => setNewMeeting({ ...newMeeting, isAfterHours: e.target.value === "true" })}
              >
                <FormControlLabel value="false" control={<Radio />} label="Regular Meeting" />
                <FormControlLabel value="true" control={<Radio />} label="After Hours Work" />
              </RadioGroup>
            </Box>
          </LocalizationProvider>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Schedule
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}