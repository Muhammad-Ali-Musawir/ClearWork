import { Box, Button, Typography, Container, Paper, Checkbox, FormControlLabel } from "@mui/material";
import { useState } from "react";
import api from "../services/api";

interface ConsentScreenProps {
  onAgree: () => void;
  userId: number;
}

export default function ConsentScreen({ onAgree, userId }: ConsentScreenProps) {
  const [consentGiven, setConsentGiven] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAgree = async () => {
    if (!consentGiven) {
      setError("Please check the consent checkbox to continue");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api.put(`/user/${userId}/consent`);
      localStorage.setItem("clearwork_consent", "true");
      onAgree();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save consent. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <Container maxWidth="sm">
      <Paper elevation={8} sx={{ mt: { xs: 4, sm: 8 }, p: { xs: 4, sm: 6 }, textAlign: "center" }}>
        <Typography variant="h3" gutterBottom fontWeight="bold" color="#1e40af">
          Welcome to ClearWork
        </Typography>

        <Typography variant="body1" paragraph sx={{ mt: 3 }}>
          ClearWork is a <strong>privacy-first</strong> workload dashboard. We only collect:
        </Typography>

        <Typography component="ul" sx={{ textAlign: "left", mx: "auto", maxWidth: 400, mb: 4 }}>
          <li><strong>Total meeting hours per week</strong></li>
          <li><strong>After-hours activity</strong> (after 6 PM)</li>
          <li><strong>Optional daily energy check-ins</strong></li>
        </Typography>

        <Typography variant="body1" color="text.secondary" paragraph sx={{ fontWeight: "bold", mb: 2 }}>
          Data Storage & Privacy
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph sx={{ textAlign: "left", mx: "auto", maxWidth: 500 }}>
          Your data is stored locally on your device and in our secure database. We only store:
          <br />• Meeting duration and timing information
          <br />• Work hours preferences
          <br />• Optional check-in responses
          <br /><br />
          <strong>We do NOT store:</strong>
          <br />• Meeting titles, participants, or content
          <br />• Email content or messages
          <br />• Any personal identifiable information beyond your email address
          <br /><br />
          You can pause tracking, export your data, or delete everything at any time from the Privacy Controls section.
        </Typography>

        {error && (
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          </Box>
        )}

        <Box mt={4} sx={{ textAlign: "left", mx: "auto", maxWidth: 500 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                required
              />
            }
            label={
              <Typography variant="body2">
                I understand and consent to ClearWork's privacy policy. I agree to use this service.
              </Typography>
            }
          />
        </Box>

        <Box mt={4}>
          <Button
            variant="contained"
            size="large"
            onClick={handleAgree}
            disabled={loading || !consentGiven}
            sx={{
              px: 6,
              py: 1.5,
              borderRadius: 3,
              fontSize: "1.1rem",
              fontWeight: "bold",
            }}
          >
            {loading ? "Saving..." : "I Agree – Let's Start"}
          </Button>
        </Box>

        <Typography variant="caption" display="block" sx={{ mt: 6, color: "text.disabled" }}>
          By continuing, you agree to our Privacy Policy and Terms of Service.
        </Typography>
      </Paper>
    </Container>
  );
}