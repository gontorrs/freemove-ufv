import React from "react";

const ToggleSwitch = ({ label, checked, onChange, disabled = false, message = "" }) => {
  const containerStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.5rem",
    marginBottom: "1rem",
    backgroundColor: "var(--bg-color)",
    color: "var(--text-color)",
    padding: "1rem",
    borderRadius: "0.75rem",
    opacity: disabled ? 0.6 : 1,
  };

  const rowStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start", 
  gap: "1rem",
  flexWrap: "wrap", 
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
    cursor: disabled ? "not-allowed" : "pointer",
  };

  const trackStyle = {
    width: "60px",
    height: "28px",
    borderRadius: "14px",
    backgroundColor: checked ? "var(--accent-color)" : "var(--inactive-color)",
    position: "relative",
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
    minWidth: "24px",
  };

  const messageStyle = {
    fontSize: "0.9rem",
    fontStyle: "italic",
    color: "var(--inactive-color)",
  };

  return (
    <div style={containerStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>{label}</span>
        <div style={trackWrapper} onClick={!disabled ? onChange : undefined}>
          <div style={trackStyle}>
            <div style={thumbStyle}></div>
            <input
              type="checkbox"
              checked={checked}
              onChange={onChange}
              disabled={disabled}
              style={{ display: "none" }}
            />
          </div>
          <span style={stateTextStyle}>{checked ? "ON" : "OFF"}</span>
        </div>
      </div>
      {disabled && message && <div style={messageStyle}>{message}</div>}
    </div>
  );
};

export default ToggleSwitch;
