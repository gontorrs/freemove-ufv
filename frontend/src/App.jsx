import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import HomeScreen from "./components/Homescreen";
import Favorites from "./components/Favorites";
import Sidebar from "./components/Sidebar";
import EmergencyContacts from "./components/EmergencyContacts";
import Settings from "./components/Settings";
import Profile from "./components/Profile";
import Tutorial from "./components/Tutorial";
import Login from "./components/Login";
import Register from "./components/Register";
import { TransportProvider } from "./components/TransportContext";
import { useFontSize } from "./components/FontSizeContext.jsx";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Auth check component that redirects to login if not authenticated
const RequireAuth = ({ children }) => {
  const isAuthenticated = localStorage.getItem("token");
  const location = useLocation();
  
  if (!isAuthenticated) {
    // Redirect to login with return path
    window.location.href = `/login?returnTo=${encodeURIComponent(location.pathname)}`;
    return null;
  }
  
  return children;
};

const AppContent = () => {
  const { fontSize } = useFontSize();
  const location = useLocation();

  const [tutorialStep, setTutorialStep] = useState(() => {
    const completed = localStorage.getItem("tutorialCompleted");
    const step = localStorage.getItem("tutorialStep");
    return completed ? 0 : step ? parseInt(step) : 1;
  });

  const handleTutorialNext = () => {
    setTimeout(() => {
      setTutorialStep((prev) => {
        const next = prev + 1;
        if (next > 11) {
          localStorage.setItem("tutorialCompleted", "true");
          localStorage.removeItem("tutorialStep");
          return 0;
        } else {
          localStorage.setItem("tutorialStep", next);
          return next;
        }
      });
    }, 50); // slight delay to avoid glitches
  };

  // Check for saved theme on load
  useEffect(() => {
    const savedTheme = localStorage.getItem("colorTheme") || "default";
    document.body.className = "";
    document.body.classList.add(`color-theme-${savedTheme}`);
  }, []);

  return (
    <div className="app-wrapper">
      <div style={{ ...styles.appContainer, fontSize: `${fontSize}px` }}>
        <Sidebar />
        <div style={styles.contentContainer}>
          <Routes>
            {/* Public routes that don't require authentication */}
            <Route
              path="/"
              element={
                <HomeScreen
                  tutorialStep={tutorialStep}
                  onTutorialNext={handleTutorialNext}
                />
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Profile is accessible to all users for accessibility settings */}
            <Route
              path="/profile"
              element={
                <Profile
                  tutorialStep={tutorialStep}
                  onTutorialNext={handleTutorialNext}
                />
              }
            />
            
            {/* Protected routes that require authentication */}
            <Route
              path="/favorites"
              element={
                <RequireAuth>
                  <Favorites
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </RequireAuth>
              }
            />
            <Route
              path="/settings"
              element={
                <RequireAuth>
                  <Settings
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </RequireAuth>
              }
            />
            <Route
              path="/emergency-contacts"
              element={
                <RequireAuth>
                  <EmergencyContacts
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </RequireAuth>
              }
            />
          </Routes>
        </div>
      </div>

      {/* Show tutorial only on corresponding screens */}
      {shouldShowTutorial(location.pathname, tutorialStep) && (
        <Tutorial step={tutorialStep} onNext={handleTutorialNext} />
      )}
    </div>
  );
};

const App = () => (
  <TransportProvider>
    <Router>
      <AppContent />
    </Router>
  </TransportProvider>
);

// Logic for showing tutorial only on corresponding screen
const shouldShowTutorial = (path, step) => {
  if (step === 0) return false;
  if (step >= 1 && step <= 4 && path === "/") return true;
  if (step === 5 && path === "/favorites") return true;
  if (step >= 6 && step <= 7 && path === "/profile") return true;
  if (step >= 8 && step <= 9 && path === "/settings") return true;
  if ((step === 10 || step === 11) && path === "/emergency-contacts") return true;
  return false;
};

const styles = {
  appContainer: {
    display: "flex",
    height: "100vh",
    width: "100vw",
  },
  contentContainer: {
    flex: 1,
    overflow: "auto",
    padding: "20px",
    position: "relative",
  },
};

export default App;
