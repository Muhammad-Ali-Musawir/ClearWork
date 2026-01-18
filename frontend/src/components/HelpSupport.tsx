import { Box, Typography, Paper, Accordion, AccordionSummary, AccordionDetails, Divider, Alert } from "@mui/material";
import { ExpandMore, HelpOutline, QuestionAnswer, Security, Settings, Dashboard } from "@mui/icons-material";

export default function HelpSupport() {
  return (
    <Box>
      <Typography variant="h3" fontWeight="bold" gutterBottom color="#1e40af">
        Help & Support
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4 }}>
        Find answers to common questions and learn how to use ClearWork effectively.
      </Typography>

      {/* Getting Started */}
      <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <HelpOutline color="primary" />
          Getting Started
        </Typography>
        <Divider sx={{ my: 2 }} />
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">How does ClearWork work?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              ClearWork tracks your meeting hours, after-hours work, and daily energy levels to calculate a Workload Balance Score.
              The system provides personalized nudges to help you maintain a healthy work-life balance. All data is stored locally on your device.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">How do I add meetings?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Go to the Dashboard and use the "Schedule" button in the "Today's Schedule" card. Fill in the meeting details,
              including name, time, duration, and whether it's a regular meeting or after-hours work.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">What is the Workload Balance Score?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              The Workload Balance Score (0-100) is calculated based on your meeting hours and after-hours work.
              Scores above 80 indicate healthy balance, 50-79 are moderate, and below 50 suggest heavy workload.
              The score helps you understand when to take breaks or adjust your schedule.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Paper>

      {/* Privacy & Security */}
      <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Security color="primary" />
          Privacy & Security
        </Typography>
        <Divider sx={{ my: 2 }} />
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">Is my data private?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Yes! All your data is stored locally on your device. Nothing is sent to external servers,
              and your manager cannot see your individual data. ClearWork is designed with privacy as a core principle.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">Can I pause tracking?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Yes! Go to Privacy Controls and click "Pause Tracking". While paused, no new data will be saved.
              You can resume tracking at any time.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">How do I export or delete my data?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Visit the Privacy Controls page. You can export all your data as a CSV file or permanently delete everything.
              You have complete control over your data at all times.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Paper>

      {/* Features */}
      <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Dashboard color="primary" />
          Features
        </Typography>
        <Divider sx={{ my: 2 }} />
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">What are Smart Nudges?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Smart Nudges are context-aware suggestions that help you maintain work-life balance. They analyze your patterns
              and provide gentle reminders like "You've had many meetings today, consider blocking focus time tomorrow."
              All analysis happens locally on your device.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">How do daily check-ins work?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Daily check-ins let you record your energy level (Low, OK, or High) and add optional notes.
              This helps the system understand your patterns and provide better insights. You can update your check-in anytime during the day.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">What does the Weekly Summary show?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              The Weekly Summary provides a 13-week trend analysis showing your workload scores, meeting hours,
              and after-hours work. It includes personalized insights to help you identify patterns and improve your work-life balance.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Paper>

      {/* Settings */}
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Settings color="primary" />
          Settings & Configuration
        </Typography>
        <Divider sx={{ my: 2 }} />
        
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">How do I change my work hours?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Go to Settings and use the "Work Hours" section. Set your preferred start and end times.
              The system uses these to better understand your work patterns.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="h6">Can I customize notifications?</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>
              Yes! In Settings, you can enable or disable daily evening nudges and weekly summaries.
              All notifications are processed locally and never sent to external servers.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </Paper>

      {/* Support Alert */}
      <Alert severity="info" sx={{ mt: 4 }}>
        <Typography variant="body2">
          <strong>Need more help?</strong> ClearWork is designed to be intuitive and privacy-focused.
          All your data stays on your device, and you have full control. For technical issues,
          check your browser console or contact your system administrator.
        </Typography>
      </Alert>
    </Box>
  );
}

