import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ToggleSwitch from "./ToggleSwitch";
import { useFontSize } from "./FontSizeContext.jsx";

const Settings = () => {
  const { fontSize } = useFontSize();
  const [transportModes, setTransportModes] = useState({
    bus: true,
    metro: true,
  });

  return (
    <div style={{ ...styles.container, fontSize: `${fontSize}px` }}>
      <h2 style={styles.title}>⚙️ Settings</h2>

      <h3 style={styles.subtitle}>Preferred Mode of Transport</h3>

      <ToggleSwitch 
        label="Bus" 
        checked={transportModes.bus} 
        onChange={() => setTransportModes(prev => ({ ...prev, bus: !prev.bus }))} 
      />
      <ToggleSwitch 
        label="Metro" 
        checked={transportModes.metro} 
        onChange={() => setTransportModes(prev => ({ ...prev, metro: !prev.metro }))} 
      />

      <Link to="/" style={styles.backLink}>🔙 Go Back Home</Link>
    </div>
  );
};

// Estilos en línea para la página de Settings
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    height: "100vh",
    background: "#181818",
    color: "white",
    paddingTop: "20px",
  },
  title: {
    fontSize: "1.5em", // ✅ Tamaño relativo (se adapta con fontSize dinámico)
    marginBottom: "20px",
  },
  subtitle: {
    fontSize: "1.2em", // ✅ Tamaño relativo
    marginBottom: "10px",
  },
  backLink: {
    textDecoration: "none",
    fontSize: "1.2em", // ✅ Tamaño relativo
    color: "#007bff",
    marginTop: "20px",
  },
};

export default Settings;
