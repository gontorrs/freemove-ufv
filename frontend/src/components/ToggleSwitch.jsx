import React from "react";
import "../index.css";

const ToggleSwitch = ({ label, checked, onChange, disabled = false, message = "" }) => {
  return (
    <div className={`toggle-container ${disabled ? "disabled" : ""}`}>
      <div className="toggle-row">
        <span className="toggle-label">{label}</span>
        <div
          className="toggle-wrapper"
          onClick={!disabled ? onChange : undefined}
        >
          <div className={`toggle-track ${checked ? "on" : "off"}`}>
            <div className="toggle-thumb"></div>
            <input
              type="checkbox"
              checked={checked}
              onChange={onChange}
              disabled={disabled}
              style={{ display: "none" }}
            />
          </div>
          <span className="toggle-state">{checked ? "ON" : "OFF"}</span>
        </div>
      </div>
      {disabled && message && <div className="toggle-message">{message}</div>}
    </div>
  );
};

export default ToggleSwitch;
