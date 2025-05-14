import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from "react-router-dom";
import HomeScreen from "./components/Homescreen";
import Favorites from "./components/Favorites";
import Sidebar from "./components/Sidebar";
import EmergencyContacts from "./components/EmergencyContacts";
import Settings from "./components/Settings";
import Profile from "./components/Profile";
import Tutorial from "./components/Tutorial";
import Login from "./components/Login";
import Register from "./components/Register";
import { useFontSize } from "./components/FontSizeContext.jsx";
import { AuthProvider, useAuth } from "./components/AuthContext.jsx";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Protected route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    // Redirect to login page but save the location they were trying to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const AppContent = () => {
  const { fontSize } = useFontSize();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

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
    }, 50); // slight delay to prevent glitches
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("colorTheme") || "default";
    document.body.className = "";
    document.body.classList.add(`color-theme-${savedTheme}`);
  }, []);

  return (
    <div className="app-wrapper">
      <div style={{ ...styles.appContainer, fontSize: `${fontSize}px` }}>
        {isAuthenticated && <Sidebar />}
        <div style={styles.contentContainer}>
          <Routes>
            <Route
              path="/login"
              element={
                isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login />
                )
              }
            />
            <Route
              path="/register"
              element={
                isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Register />
                )
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomeScreen
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/favorites"
              element={
                <ProtectedRoute>
                  <Favorites
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/emergency-contacts"
              element={
                <ProtectedRoute>
                  <EmergencyContacts
                    tutorialStep={tutorialStep}
                    onTutorialNext={handleTutorialNext}
                  />
                </ProtectedRoute>
              }
            />
            {/* Redirect any unknown routes to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>

      {/* Show tutorial only for authenticated users when appropriate */}
      {isAuthenticated && shouldShowTutorial(location.pathname, tutorialStep) && (
        <Tutorial step={tutorialStep} onNext={handleTutorialNext} />
      )}
    </div>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </Router>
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
    overflow: "hidden",
    padding: "20px",
    position: "relative",
  },
};

export default App;
