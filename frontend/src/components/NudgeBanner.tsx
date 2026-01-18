import { Alert, Box } from "@mui/material";
import { Warning } from "@mui/icons-material";

interface NudgeBannerProps {
  nudge: { message: string; severity: "warning" | "info" | "error" } | null;
}

export default function NudgeBanner({ nudge }: NudgeBannerProps) {
  if (!nudge) return null;

  return (
    <Box sx={{ mb: 2, mt: 1 }}>
      <Alert
        severity={nudge.severity === "error" ? "error" : nudge.severity === "warning" ? "warning" : "info"}
        icon={<Warning />}
        sx={{
          borderRadius: 2,
          "& .MuiAlert-message": {
            width: "100%",
          },
        }}
      >
        <strong>{nudge.message}</strong>
      </Alert>
    </Box>
  );
}