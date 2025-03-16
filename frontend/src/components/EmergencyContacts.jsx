import React from "react";
import { useFontSize } from "../context/FontSizeContext.jsx";
import { Link } from "react-router-dom";

const EmergencyContacts = () => {
  const { fontSize } = useFontSize(); // ✅ Get font size

  return (
    <div style={{ fontSize: `${fontSize}px`, padding: "20px", textAlign: "center" }}>
      <h1>🚨 Emergency Contacts</h1>

      <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "20px" }}>
        <div style={{ padding: "20px", background: "#222", borderRadius: "10px", minWidth: "200px" }}>
          <strong>Susan Light</strong>
          <p>Mom</p>
          <p>+34 999999999</p>
        </div>
        <div style={{ padding: "20px", background: "#222", borderRadius: "10px", minWidth: "200px" }}>
          <strong>James Brown</strong>
          <p>Dad</p>
          <p>+34 999999999</p>
        </div>
        <div style={{ padding: "20px", background: "#222", borderRadius: "10px", minWidth: "200px" }}>
          <strong>Jon Sanders</strong>
          <p>Grandad</p>
          <p>+34 999999999</p>
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        <Link to="/" style={{ fontSize: `${fontSize}px`, color: "#007bff", textDecoration: "none" }}>🔙 Go Back Home</Link>
      </div>
    </div>
  );
};

export default EmergencyContacts;
