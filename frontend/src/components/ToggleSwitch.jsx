
import React from "react";

const ToggleSwitch = ({ label, checked, onChange }) => {
  const containerStyle = {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1rem",
    backgroundColor: "var(--bg-color)",
    color: "var(--text-color)",
    padding: "1rem",
    borderRadius: "0.75rem",
    justifyContent: "flex-start",
  };

  const labelStyle = {
    fontSize: "1.2rem",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  };

  const trackWrapper = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const trackStyle = {
    width: "60px",
    height: "28px",
    borderRadius: "14px",
    backgroundColor: checked ? "var(--accent-color)" : "var(--inactive-color)",
    position: "relative",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
    border: "1px solid var(--inactive-color)",
    boxShadow: "inset 0 0 4px rgba(0, 0, 0, 0.1)",
  };

  const thumbStyle = {
    position: "absolute",
    top: "3px",
    left: checked ? "34px" : "4px",
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    boxShadow: "0 0 2px rgba(0,0,0,0.2)",
    transition: "left 0.3s ease",
    zIndex: 2,
  };

  const stateTextStyle = {
    fontSize: "10px",
    fontWeight: "bold",
    color: "var(--toggle-text-color)",
    minWidth: "24px"
  };

  return (
    <div style={containerStyle}>
      <span style={labelStyle}>{label}</span>
      <div style={trackWrapper}>
        <div style={trackStyle} onClick={onChange}>
          <div style={thumbStyle}></div>
          <input
            type="checkbox"
            checked={checked}
            onChange={onChange}
            style={{ display: "none" }}
          />
        </div>
        <span style={stateTextStyle}>{checked ? "ON" : "OFF"}</span>
      </div>
    </div>
  );
};

export default ToggleSwitch;
