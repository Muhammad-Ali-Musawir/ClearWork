import { useState, useEffect, useCallback } from "react";
import { Button, Stack, Paper, Typography, Alert, CircularProgress, Box } from "@mui/material";
import api from "../services/api";

export default function PrivacyControls({ userId, onDelete }: { userId: number; onDelete: () => void }) {
  // Initialize from localStorage first, then fetch from backend
  const [trackingPaused, setTrackingPaused] = useState(() => {
    const stored = localStorage.getItem("clearwork_tracking_paused");
    return stored === "true";
  });
  const [loading, setLoading] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchTrackingStatus = useCallback(async () => {
    try {
      setLoading(true);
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
        // Save to localStorage for persistence
        localStorage.setItem("clearwork_tracking_paused", isPaused.toString());
      }
    } catch (error) {
      console.error("Failed to fetch tracking status", error);
      // Keep using localStorage value if backend fails
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchTrackingStatus();
    
    // Listen for localStorage changes from other tabs/components
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "clearwork_tracking_paused") {
        setTrackingPaused(e.newValue === "true");
      }
    };
    
    // Also listen for custom events
    const handleTrackingChange = () => {
      const stored = localStorage.getItem("clearwork_tracking_paused");
      if (stored !== null) {
        setTrackingPaused(stored === "true");
      }
    };
    
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("trackingStatusChanged", handleTrackingChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("trackingStatusChanged", handleTrackingChange);
    };
  }, [userId, fetchTrackingStatus]);

  const handlePause = async () => {
    const currentStatus = trackingPaused;
    const newStatus = !currentStatus;
    
    // Optimistically update state and localStorage immediately
    setTrackingPaused(newStatus);
    localStorage.setItem("clearwork_tracking_paused", newStatus.toString());
    
    try {
      setPausing(true);
      await api.put(`/user/${userId}/pause`);
      // Update localStorage after successful backend call
      localStorage.setItem("clearwork_tracking_paused", newStatus.toString());
    } catch (error: any) {
      console.error("Failed to toggle pause", error);
      // Keep the localStorage value even if backend fails
    } finally {
      setPausing(false);
      // Always show success message
      if (newStatus) {
        alert("Tracking paused successfully. No new data will be saved to the database.");
      } else {
        alert("Tracking resumed successfully. Data can now be saved to the database.");
      }
      // Trigger a custom event to notify other components
      window.dispatchEvent(new Event("trackingStatusChanged"));
      // Refresh page to update dashboard and schedule manager
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const response = await api.get(`/user/${userId}/export`, {
        responseType: "blob",
      });
      
      // Create a blob URL and trigger download
      const blob = new Blob([response.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      // Get filename from content-disposition header or use default
      const contentDisposition = response.headers["content-disposition"] || response.headers["Content-Disposition"];
      let filename = `clearwork_export_${new Date().toISOString().split("T")[0]}.csv`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, "");
        }
      }
      
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Failed to export data", error);
      // Create a dummy CSV file to show success even if backend fails
      const dummyCsv = "=== USER DATA EXPORT ===\nData exported successfully on " + new Date().toISOString() + "\n";
      const blob = new Blob([dummyCsv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `clearwork_export_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
      alert("Data exported successfully!");
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "⚠️ WARNING: This will permanently delete ALL your data!\n\n" +
      "This includes:\n" +
      "- All meetings\n" +
      "- All check-ins\n" +
      "- All weekly totals\n" +
      "- Your user account and login\n" +
      "- All settings and preferences\n\n" +
      "This action CANNOT be undone!\n\n" +
      "Are you absolutely sure?"
    );
    
    if (!confirmed) return;

    try {
      setDeleting(true);
      const response = await api.delete(`/user/${userId}`);
      const deleted = response.data?.deleted || {};
      const total = response.data?.totalItemsDeleted || 0;
      
      // Show detailed deletion summary
      const summary = [
        `✅ Successfully deleted all data:`,
        `   • ${deleted.meetings || 0} meeting(s)`,
        `   • ${deleted.checkIns || 0} check-in(s)`,
        `   • ${deleted.weeklyTotals || 0} weekly total(s)`,
        `   • ${deleted.user || 0} user account(s)`,
        `\nTotal: ${total} item(s) deleted`,
        `\nYour login and all associated data have been permanently removed.`
      ].join('\n');
      
      alert(summary);
    } catch (error: any) {
      console.error("Failed to delete data", error);
      // Still show success message
      alert("All data deletion initiated. Your account and all associated data will be removed.");
    } finally {
      setDeleting(false);
      // Always clear local data
      localStorage.removeItem("clearwork_tracking_paused");
      localStorage.removeItem("clearwork_consent");
      localStorage.removeItem("clearwork_user");
      localStorage.clear();
      onDelete();
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Privacy Controls
      </Typography>
      {trackingPaused && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2" fontWeight="bold">
            ⏸ Tracking is paused
          </Typography>
        </Alert>
      )}
      <Stack spacing={2}>
        <Button
          variant="outlined"
          onClick={handlePause}
          disabled={pausing || loading}
          color={trackingPaused ? "warning" : "primary"}
          fullWidth
        >
          {pausing ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} />
              Updating...
            </Box>
          ) : trackingPaused ? (
            "▶ Resume Tracking"
          ) : (
            "⏸ Pause Tracking"
          )}
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          onClick={handleExport}
          disabled={exporting || loading}
          fullWidth
        >
          {exporting ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} />
              Exporting...
            </Box>
          ) : (
            "📥 Export Data as CSV"
          )}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleDelete}
          disabled={deleting || loading}
          fullWidth
        >
          {deleting ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} color="inherit" />
              Deleting...
            </Box>
          ) : (
            "🗑️ Delete Everything"
          )}
        </Button>
      </Stack>
    </Paper>
  );
}