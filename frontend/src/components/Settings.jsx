import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ToggleSwitch from "./ToggleSwitch";
import { useFontSize } from "../context/FontSizeContext.jsx"; // ✅ Se mantiene el uso del tamaño de fuente
import Tutorial from "../components/Tutorial"; // ✅ Se mantiene el tutorial

const Settings = () => {
  const { fontSize } = useFontSize(); // ✅ Se mantiene el tamaño de fuente dinámico
  const [transportModes, setTransportModes] = useState({
    bus: true,
    metro: true,
  });

  const [tutorialStep, setTutorialStep] = useState(() => {
    const tutorialCompleted = localStorage.getItem("tutorialCompleted");
    return tutorialCompleted ? 0 : 6; // Si está completado, no mostrar el tutorial
  });

  const handleTutorialClick = () => {
    setTutorialStep((prevStep) => {
      if (prevStep === 7) {
        return 0;
      }
      return prevStep + 1;
    });
  };

  useEffect(() => {
    if (tutorialStep > 0) {
      document.addEventListener("click", handleTutorialClick);
    }
    return () => {
      document.removeEventListener("click", handleTutorialClick);
    };
  }, [tutorialStep]);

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

      {/* Mostrar tutorial solo en los pasos 6 y 7 */}
      {tutorialStep > 0 && <Tutorial step={tutorialStep} />}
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
