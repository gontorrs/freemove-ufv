import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ToggleSwitch from "./ToggleSwitch";
import { useFontSize } from "../context/FontSizeContext.jsx"; // ✅ Import the font size context

const Settings = () => {
  const { fontSize } = useFontSize(); // ✅ Get font size from context

  // Estado para los modos de transporte
  const [transportModes, setTransportModes] = useState({
    bus: true,
    metro: true,
  });

  // Cargar estado desde localStorage al iniciar
  useEffect(() => {
    const storedModes = JSON.parse(localStorage.getItem("transportModes"));
    if (storedModes) {
      setTransportModes(storedModes);
    }
  }, []);

  // Guardar cambios en localStorage
  useEffect(() => {
    localStorage.setItem("transportModes", JSON.stringify(transportModes));
  }, [transportModes]);

  // Manejar cambios en los toggles
  const handleToggle = (mode) => {
    setTransportModes((prev) => ({
      ...prev,
      [mode]: !prev[mode],
    }));
  };

  return (
    <div style={{ ...styles.container, fontSize: `${fontSize}px` }}> {/* ✅ Apply fontSize */}
      <h2 style={styles.title}>⚙️ Settings</h2>

      <h3 style={styles.subtitle}>Preferred Mode of Transport</h3>

      <ToggleSwitch label="Bus" checked={transportModes.bus} onChange={() => handleToggle("bus")} />
      <ToggleSwitch label="Metro" checked={transportModes.metro} onChange={() => handleToggle("metro")} />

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
    fontSize: "1.5em", // ✅ Use relative size (scales with parent fontSize)
    marginBottom: "20px",
  },
  subtitle: {
    fontSize: "1.2em", // ✅ Use relative size
    marginBottom: "10px",
  },
  backLink: {
    textDecoration: "none",
    fontSize: "1.2em", // ✅ Use relative size
    color: "#007bff",
    marginTop: "20px",
  },
};

export default Settings;
