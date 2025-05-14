import React from "react";
import "../index.css";

const EmergencyContactCard = ({ contact, onRemove }) => {
  return (
    <div className="emergency-card">
      <a href={`tel:${contact.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <h3>{contact.name}</h3>
        <p className="relation">{contact.relation}</p>
        <p className="phone">{contact.phone}</p>
      </a>
      {contact && contact.name && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          style={{
            position: "absolute",
            top: "0.5rem",
            right: "0.5rem",
            padding: "0.25rem 0.5rem",
            borderRadius: "4px",
            border: "none",
            backgroundColor: "#e74c3c",
            color: "white",
            cursor: "pointer",
            fontSize: "0.8rem"
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default EmergencyContactCard;
