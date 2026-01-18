import { useState, useEffect } from "react";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Link,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import api from "../services/api";

interface LoginPageProps {
  onLogin: (user: { id: number; email: string }) => void;
  onSwitchToSignup: () => void;
}

export default function LoginPage({ onLogin, onSwitchToSignup }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetStep, setResetStep] = useState(0); // 0: enter email, 1: enter token and new password
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  // Debug: Log when resetToken changes
  useEffect(() => {
    if (resetToken) {
      console.log("Reset token state updated:", resetToken);
    }
  }, [resetToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const user = response.data;
      localStorage.setItem("clearwork_user", JSON.stringify(user));
      localStorage.setItem("clearwork_userId", user.id.toString());
      onLogin(user);
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordClick = () => {
    setForgotPasswordOpen(true);
    setResetStep(0);
    setResetEmail("");
    setResetToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResetError("");
    setResetSuccess("");
  };

  const handleCloseForgotPassword = () => {
    setForgotPasswordOpen(false);
    setResetStep(0);
    setResetEmail("");
    setResetToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResetError("");
    setResetSuccess("");
  };

  const handleRequestReset = async () => {
    setResetError("");
    setResetSuccess("");
    setResetLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", { email: resetEmail });
      console.log("Forgot password response:", response.data);
      
      // Always check for resetToken and auto-fill it
      const token = response.data?.resetToken || response.data?.reset_token;
      console.log("Extracted token:", token);
      
      if (token) {
        // Auto-fill the token immediately
        console.log("Setting reset token to:", token);
        setResetToken(token);
        // Show success message
        setResetSuccess("Reset token generated! Please enter your new password below.");
        // Move to password reset step
        setResetStep(1);
      } else {
        // No token in response (shouldn't happen, but handle gracefully)
        console.warn("No reset token in response:", response.data);
        setResetSuccess("Password reset email sent! Please check your inbox for the reset token.");
        setResetStep(1);
      }
    } catch (err: any) {
      console.error("Reset password error:", err);
      setResetError(err.response?.data?.error || "Failed to send reset email. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setResetError("");
    setResetSuccess("");

    if (newPassword !== confirmNewPassword) {
      setResetError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setResetError("Password must be at least 6 characters");
      return;
    }

    setResetLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token: resetToken,
        newPassword: newPassword,
      });
      setResetSuccess(response.data.message || "Password reset successfully! You can now login.");
      setTimeout(() => {
        handleCloseForgotPassword();
      }, 2000);
    } catch (err: any) {
      setResetError(err.response?.data?.error || "Failed to reset password. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={8} sx={{ mt: { xs: 4, sm: 8 }, p: { xs: 4, sm: 6 } }}>
        <Typography variant="h3" gutterBottom fontWeight="bold" color="#1e40af" textAlign="center">
          ClearWork
        </Typography>
        <Typography variant="h5" gutterBottom textAlign="center" sx={{ mb: 4 }}>
          Welcome Back
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2 }}
            autoComplete="email"
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 1 }}
            autoComplete="current-password"
          />
          <Box textAlign="right" sx={{ mb: 3 }}>
            <Link
              component="button"
              type="button"
              onClick={handleForgotPasswordClick}
              sx={{ cursor: "pointer", fontSize: "0.875rem" }}
            >
              Forgot Password?
            </Link>
          </Box>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ mb: 2, py: 1.5 }}
          >
            {loading ? <CircularProgress size={24} /> : "Login"}
          </Button>
        </Box>

        <Box textAlign="center" sx={{ mt: 3 }}>
          <Typography variant="body2">
            Don't have an account?{" "}
            <Link
              component="button"
              type="button"
              onClick={onSwitchToSignup}
              sx={{ cursor: "pointer" }}
            >
              Sign up
            </Link>
          </Typography>
        </Box>
      </Paper>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotPasswordOpen} onClose={handleCloseForgotPassword} maxWidth="sm" fullWidth>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogContent>
          <Stepper activeStep={resetStep} sx={{ mt: 2, mb: 4 }}>
            <Step>
              <StepLabel>Enter Email</StepLabel>
            </Step>
            <Step>
              <StepLabel>Reset Password</StepLabel>
            </Step>
          </Stepper>

          {resetError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {resetError}
            </Alert>
          )}

          {resetSuccess && (
            <Alert 
              severity="success" 
              sx={{ 
                mb: 2,
                whiteSpace: "pre-line",
                "& .MuiAlert-message": {
                  width: "100%",
                },
              }}
            >
              {resetSuccess}
            </Alert>
          )}

          {resetStep === 0 && (
            <Box>
              <Typography variant="body2" sx={{ mb: 2 }}>
                Enter your email address and we'll send you a password reset token.
              </Typography>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                sx={{ mb: 2 }}
                autoComplete="email"
              />
            </Box>
          )}

          {resetStep === 1 && (
            <Box>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {resetToken 
                  ? "Your reset token has been automatically filled. Please enter your new password below."
                  : "Enter the reset token you received via email and your new password."}
              </Typography>
              <TextField
                label="Reset Token"
                fullWidth
                required
                value={resetToken || ""}
                onChange={(e) => setResetToken(e.target.value)}
                sx={{ mb: 2 }}
                placeholder="Paste the token from your email"
                InputProps={{
                  readOnly: !!resetToken && resetToken.length > 0, // Make read-only if token is auto-filled
                }}
                helperText={resetToken && resetToken.length > 0 ? "✓ Token automatically filled (Development Mode)" : "Enter the token from your email"}
              />
              <TextField
                label="New Password"
                type="password"
                fullWidth
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                sx={{ mb: 2 }}
                autoComplete="new-password"
                helperText="Must be at least 6 characters"
                autoFocus={!!resetToken} // Auto-focus password field if token is auto-filled
              />
              <TextField
                label="Confirm New Password"
                type="password"
                fullWidth
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                sx={{ mb: 2 }}
                autoComplete="new-password"
                error={confirmNewPassword !== "" && newPassword !== confirmNewPassword}
                helperText={
                  confirmNewPassword !== "" && newPassword !== confirmNewPassword
                    ? "Passwords do not match"
                    : ""
                }
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForgotPassword}>Cancel</Button>
          {resetStep === 0 && (
            <Button
              onClick={handleRequestReset}
              variant="contained"
              disabled={resetLoading || !resetEmail}
            >
              {resetLoading ? <CircularProgress size={24} /> : "Send Reset Token"}
            </Button>
          )}
          {resetStep === 1 && (
            <Button
              onClick={handleResetPassword}
              variant="contained"
              disabled={
                resetLoading ||
                !resetToken ||
                !newPassword ||
                !confirmNewPassword ||
                newPassword !== confirmNewPassword
              }
            >
              {resetLoading ? <CircularProgress size={24} /> : "Reset Password"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
}

