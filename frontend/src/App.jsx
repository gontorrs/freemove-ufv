import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomeScreen from "./components/Homescreen";
import Favorites from "./components/Favorites";
import Sidebar from "./components/Sidebar";
import EmergencyContacts from "./components/EmergencyContacts";
import Settings from "./components/Settings";
import Profile from "./components/Profile";
import { useFontSize } from "./context/FontSizeContext.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"; // ✅ URL del backend

const App = () => {
  const { fontSize } = useFontSize();

  return (
    <Router>
      <div style={{ ...styles.appContainer, fontSize: `${fontSize}px` }}>
        <Sidebar />
        <div style={styles.contentContainer}>
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/emergency-contacts" element={<EmergencyContacts />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

// Exportamos API_URL para que otros archivos puedan usarlo
export { API_URL };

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
  },
};

export default App;
