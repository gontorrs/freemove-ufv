// Import necessary libraries and components
import React, { useState } from "react";
import ToggleSwitch from "./ToggleSwitch";
import { useFontSize } from "./FontSizeContext.jsx";
import Tutorial from "./Tutorial.jsx";
import "../index.css"; // Make sure this is where your styles live

// Settings screen component
const Settings = ({ tutorialStep, onTutorialNext }) => {
  // Access current font size from global context
  const { fontSize } = useFontSize();

  // Local state to manage selected transport modes
  const [transportModes, setTransportModes] = useState({
    bus: false,
    metro: true,
  });

  return (
    // Main container for settings
    <div className="settings-container">
      <h2 className="settings-title">⚙️ Settings</h2>

      {/* Section: transport preference */}
      <h3 className="settings-subtitle">Preferred Mode of Transport</h3>

      {/* Bus toggle - disabled for now, shown as "coming soon" */}
      <ToggleSwitch 
        label="Bus" 
        checked={transportModes.bus} 
        onChange={() => setTransportModes(prev => ({ ...prev, bus: !prev.bus }))}
        disabled={true}
        message="Coming in future updates"
      />

      {/* Metro toggle - enabled by default */}
      <ToggleSwitch 
        label="Metro" 
        checked={transportModes.metro} 
        onChange={() => setTransportModes(prev => ({ ...prev, metro: !prev.metro }))} 
      />
    </div>
  );
};

export default Settings;
