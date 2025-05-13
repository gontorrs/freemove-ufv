import React from "react";
import "../index.css";

const EmergencyContactCard = ({ contact }) => {
  return (
    <a href={`tel:${contact.phone}`} className="emergency-card">
      <h3>{contact.name}</h3>
      <p className="relation">{contact.relation}</p>
      <p className="phone">{contact.phone}</p>
    </a>
  );
};

export default EmergencyContactCard;
