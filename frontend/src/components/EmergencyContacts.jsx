// Import necessary libraries and components
import React from "react";
import EmergencyContactCard from "./EmergencyContactCard";
import Tutorial from "../components/Tutorial";

// Static list of emergency contacts
const emergencyContacts = [
  { id: 1, name: "Susan Light", relation: "Mom", phone: "+34 612345678" },
  { id: 2, name: "James Brown", relation: "Dad", phone: "+34 687654321" },
  { id: 3, name: "Jon Sanders", relation: "Grandad", phone: "+34 623456789" },
];

const EmergencyContacts = ({ tutorialStep, onTutorialNext }) => {
  return (
    // Main container
    <div className="emergency-container">
      {/* Section title */}
      <h2 className="emergency-title">🚨 Emergency Contacts</h2>

      {/* Contact cards container */}
      <div className="emergency-card-container">
        {emergencyContacts.map((contact) => (
          <EmergencyContactCard key={contact.id} contact={contact} />
        ))}
      </div>
    </div>
  );
};

export default EmergencyContacts;