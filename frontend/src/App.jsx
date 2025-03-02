import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomeScreen from "./components/Homescreen";
import Favorites from "./components/Favorites";
import Sidebar from "./components/Sidebar";
import EmergencyContacts from "./components/EmergencyContacts";
import Settings from "./components/Settings";

const App = () => {
  return (
    <Router>
      <div style={styles.appContainer}>
        <Sidebar />
        <div style={styles.contentContainer}>
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/profile" element={<h2>👤 Profile Page</h2>} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/emergency-contacts" element={<EmergencyContacts />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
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
  },
};

export default App;
