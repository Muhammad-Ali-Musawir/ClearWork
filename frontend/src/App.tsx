import React from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Toolbar,
  AppBar,
  Button,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  BarChart,
  Notifications,
  Security,
  Settings,
  Help,
} from "@mui/icons-material";

import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import ConsentScreen from "./components/ConsentScreen";
import Dashboard from "./components/Dashboard";
import WeeklySummary from "./components/WeeklySummary";
import Nudges from "./components/Nudges";
import Privacy from "./components/Privacy";
import SettingsPage from "./components/SettingsPage";
import HelpSupport from "./components/HelpSupport";
import NudgeBanner from "./components/NudgeBanner";
import api from "./services/api";

const theme = createTheme({
  palette: { mode: "light", primary: { main: "#2563eb" } },
});

const drawerWidth = 280;

interface User {
  id: number;
  email: string;
  consentGiven?: boolean;
}

export default function App() {
  const [user, setUser] = React.useState<User | null>(() => {
    const saved = localStorage.getItem("clearwork_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showSignup, setShowSignup] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [showConsent, setShowConsent] = React.useState(false);
  const [userConsentGiven, setUserConsentGiven] = React.useState<boolean | null>(null);
  const [topNudge, setTopNudge] = React.useState<any>(null);

  const handleLogin = async (loggedInUser: User) => {
    setUser(loggedInUser);
    // Fetch full user data to check consent status
    try {
      const userRes = await api.get(`/user/${loggedInUser.id}`);
      const fullUser = userRes.data;
      const consent = fullUser.consentGiven ?? false;
      const localConsent = localStorage.getItem("clearwork_consent") === "true";
      setUserConsentGiven(consent || localConsent);
      setShowConsent(!(consent || localConsent));
      // Update user object with full data
      const updatedUser = { ...loggedInUser, consentGiven: consent };
      setUser(updatedUser);
      localStorage.setItem("clearwork_user", JSON.stringify(updatedUser));
    } catch (err) {
      // If fetch fails, use consent from login response
      const consent = loggedInUser.consentGiven ?? false;
      const localConsent = localStorage.getItem("clearwork_consent") === "true";
      setUserConsentGiven(consent || localConsent);
      setShowConsent(!(consent || localConsent));
    }
  };

  const handleSignup = (newUser: User) => {
    setUser(newUser);
    // New signups will see consent page after signup
    setUserConsentGiven(false);
    setShowConsent(true);
  };

  const handleConsentAgree = () => {
    setUserConsentGiven(true);
    setShowConsent(false);
    // Update user object
    if (user) {
      const updatedUser = { ...user, consentGiven: true };
      setUser(updatedUser);
      localStorage.setItem("clearwork_user", JSON.stringify(updatedUser));
    }
  };

  // Load top priority nudge for banner
  React.useEffect(() => {
    if (user && userConsentGiven) {
      const loadTopNudge = async () => {
        try {
          const response = await api.get(`/nudges/${user.id}`);
          const nudges = response.data || [];
          const highPriorityNudges = nudges.filter((n: any) => n.priority === "high");
          if (highPriorityNudges.length > 0) {
            setTopNudge({
              message: highPriorityNudges[0].message,
              severity: highPriorityNudges[0].type === "warning" ? "warning" : "info",
            });
          } else {
            setTopNudge(null);
          }
        } catch (err) {
          console.error("Failed to load nudges for banner", err);
          setTopNudge(null);
        }
      };

      loadTopNudge();
      const interval = setInterval(loadTopNudge, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [user, userConsentGiven]);

  const handleLogout = () => {
    localStorage.removeItem("clearwork_user");
    localStorage.removeItem("clearwork_userId");
    localStorage.removeItem("clearwork_consent");
    setUser(null);
  };

  // Show login/signup if not authenticated
  if (!user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {showSignup ? (
          <SignupPage
            onSignup={handleSignup}
            onSwitchToLogin={() => setShowSignup(false)}
          />
        ) : (
          <LoginPage
            onLogin={handleLogin}
            onSwitchToSignup={() => setShowSignup(true)}
          />
        )}
      </ThemeProvider>
    );
  }

  // Show consent screen if user hasn't given consent
  if (showConsent && user && !userConsentGiven) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ConsentScreen onAgree={handleConsentAgree} userId={user.id} />
      </ThemeProvider>
    );
  }

  const menuItems: Array<{
    text: string;
    icon: React.ReactNode;
    component: React.ComponentType<any>;
    props: Record<string, any>;
  }> = [
    {
      text: "Dashboard",
      icon: <DashboardIcon />,
      component: Dashboard,
      props: { userId: user.id },
    },
    {
      text: "Weekly Summary",
      icon: <BarChart />,
      component: WeeklySummary,
      props: { userId: user.id },
    },
    {
      text: "Smart Nudges",
      icon: <Notifications />,
      component: Nudges,
      props: { userId: user.id },
    },
    {
      text: "Privacy Controls",
      icon: <Security />,
      component: Privacy,
      props: {},
    },
    {
      text: "Settings",
      icon: <Settings />,
      component: SettingsPage,
      props: { userId: user.id },
    },
    {
      text: "Help & Support",
      icon: <Help />,
      component: HelpSupport,
      props: {},
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex" }}>
        {/* Top Bar */}
        <AppBar
          position="fixed"
          sx={{
            width: `calc(100% - ${drawerWidth}px)`,
            ml: `${drawerWidth}px`,
            bgcolor: "white",
            color: "black",
          }}
        >
          <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="h6" fontWeight="bold">
              ClearWork
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
              <Button variant="outlined" size="small" onClick={handleLogout}>
                Logout
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Sidebar */}
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
        >
          <Toolbar />
          <Box sx={{ p: 3 }}>
            <Typography variant="h5" fontWeight="bold" color="#1e40af">
              ClearWork
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Workload Guardian
            </Typography>
          </Box>
          <Divider />
          <List>
            {menuItems.map((item, index) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={selectedIndex === index}
                  onClick={() => setSelectedIndex(index)}
                  sx={{
                    borderRadius: 2,
                    mx: 1,
                    my: 0.5,
                    bgcolor: selectedIndex === index ? "#dbeafe" : "transparent",
                  }}
                >
                  <ListItemIcon
                    sx={{ color: selectedIndex === index ? "#2563eb" : "inherit" }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontWeight: selectedIndex === index ? "bold" : "medium",
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Drawer>

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Toolbar />
          {/* Nudge Banner */}
          <NudgeBanner nudge={topNudge} />
          {menuItems.map((item, index) => {
            const Component = item.component;
            return (
              <Box
                key={item.text}
                sx={{
                  display: selectedIndex === index ? "block" : "none",
                }}
              >
                <Component {...item.props} />
              </Box>
            );
          })}
        </Box>
      </Box>
    </ThemeProvider>
  );
}