import React, { useState } from "react";
import "../index.css";

const EmergencyContactCard = ({ contact, onRemove }) => {
  // Only show remove button on hover
  const [isHovered, setIsHovered] = useState(false);
  
  // Check if this is a valid contact card
  const isValidCard = contact && contact.id && contact.name;

  return (
    <div 
      className="emergency-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ position: "relative" }}
    >
      <a href={`tel:${contact?.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <h3>{contact?.name}</h3>
        <p className="relation">{contact?.relation}</p>
        <p className="phone">{contact?.phone}</p>
      </a>
      
      {/* Only show remove button when card is valid, and only when hovered */}
      {isValidCard && isHovered && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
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
