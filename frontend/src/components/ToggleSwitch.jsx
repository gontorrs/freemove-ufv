// Import necessary libraries and stylesheet
import React from "react";
import "../index.css"; // Ensure this file includes toggle-related styles

// ToggleSwitch component allows switching ON/OFF states for a given label
const ToggleSwitch = ({ label, checked, onChange, disabled = false, message = "" }) => {
  return (
    // Main toggle container, includes optional disabled styling
    <div className={`toggle-container ${disabled ? "disabled" : ""}`}>
      
      {/* Row with label and switch */}
      <div className="toggle-row">
        
        {/* Label describing the toggle */}
        <span className="toggle-label">{label}</span>

        {/* Wrapper for the track and state indicator */}
        <div
          className="toggle-wrapper"
          onClick={!disabled ? onChange : undefined} // Only clickable if not disabled
        >
          {/* Track background that changes based on ON/OFF */}
          <div className={`toggle-track ${checked ? "on" : "off"}`}>
            {/* Circular thumb that moves left/right */}
            <div className="toggle-thumb"></div>

            {/* Hidden checkbox for accessibility / state control */}
            <input
              type="checkbox"
              checked={checked}
              onChange={onChange}
              disabled={disabled}
              style={{ display: "none" }}
            />
          </div>

          {/* ON/OFF text label */}
          <span className="toggle-state">{checked ? "ON" : "OFF"}</span>
        </div>
      </div>

      {/* Optional message when toggle is disabled */}
      {disabled && message && <div className="toggle-message">{message}</div>}
    </div>
  );
};

export default ToggleSwitch;
