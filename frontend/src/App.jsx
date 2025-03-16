import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomeScreen from "./components/Homescreen";
import Favorites from "./components/Favorites";
import Sidebar from "./components/Sidebar";
import EmergencyContacts from "./components/EmergencyContacts";
import Settings from "./components/Settings";
import Profile from "./components/Profile"; // ✅ Import Profile component
import { useFontSize } from "./context/FontSizeContext.jsx";  

const App = () => {
  const { fontSize } = useFontSize(); // ✅ Only use font size (no buttons here!)

  return (
    <Router>
      {/* ✅ Apply font size to the entire app */}
      <div style={{ ...styles.appContainer, fontSize: `${fontSize}px` }}>
        <Sidebar />
        <div style={styles.contentContainer}>
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/profile" element={<Profile />} /> {/* ✅ Use Profile component */}
            <Route path="/settings" element={<Settings />} />
            <Route path="/emergency-contacts" element={<EmergencyContacts />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

// Styles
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
