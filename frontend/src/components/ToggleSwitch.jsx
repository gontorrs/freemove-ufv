import React from "react";

const ToggleSwitch = ({ label, checked, onChange }) => {
  return (
    <div style={styles.container}>
      <span style={styles.label}>{label}</span>
      <label style={styles.switch}>
        <input type="checkbox" checked={checked} onChange={onChange} style={styles.hiddenInput} />
        <span style={{ ...styles.slider, backgroundColor: checked ? "#007bff" : "#bbb" }}></span>
      </label>
    </div>
  );
};

// Estilos mejorados para visibilidad y clickeabilidad
const styles = {
  container: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "250px",
    padding: "10px",
    background: "#222",
    color: "white",
    borderRadius: "10px",
    margin: "10px",
  },
  label: {
    fontSize: "16px",
  },
  switch: {
    position: "relative",
    display: "inline-block",
    width: "40px",
    height: "20px",
  },
  hiddenInput: {
    opacity: 0,
    width: "100%",
    height: "100%",
    position: "absolute",
    cursor: "pointer",
  },
  slider: {
    position: "absolute",
    top: "0",
    left: "0",
    right: "0",
    bottom: "0",
    borderRadius: "20px",
    transition: "0.4s",
  },
};

export default ToggleSwitch;
