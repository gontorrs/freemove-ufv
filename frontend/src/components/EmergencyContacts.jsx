import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useFontSize } from "../context/FontSizeContext.jsx";
import EmergencyContactCard from "./EmergencyContactCard";
import Tutorial from "../components/Tutorial";

const emergencyContacts = [
  { id: 1, name: "Susan Light", relation: "Mom", phone: "+34 999999999" },
  { id: 2, name: "James Brown", relation: "Dad", phone: "+34 999999999" },
  { id: 3, name: "Jon Sanders", relation: "Grandad", phone: "+34 999999999" },
];

const EmergencyContacts = () => {
  const { fontSize } = useFontSize();

  const [tutorialStep, setTutorialStep] = useState(() => {
    const tutorialCompleted = localStorage.getItem("tutorialCompleted");
    return tutorialCompleted ? 0 : 8; // Si está completado, no mostrar el tutorial
  });

  useEffect(() => {
    if (tutorialStep === 0) return;

    const handleTutorialClick = () => {
      setTutorialStep((prevStep) => {
        if (prevStep === 9) {
          localStorage.setItem("tutorialCompleted", "true");
          return 0;
        }
        return prevStep + 1;
      });
    };

    document.addEventListener("click", handleTutorialClick);
    return () => {
      document.removeEventListener("click", handleTutorialClick);
    };
  }, [tutorialStep]);

  return (
    <div style={{ fontSize: `${fontSize}px`, padding: "20px", textAlign: "center" }}>
      <h1>🚨 Emergency Contacts</h1>

      <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "20px" }}>
        {emergencyContacts.map((contact) => (
          <EmergencyContactCard key={contact.id} contact={contact} />
        ))}
      </div>

      <div style={{ marginTop: "20px" }}>
        <Link to="/" style={{ fontSize: `${fontSize}px`, color: "#007bff", textDecoration: "none" }}>
          🔙 Go Back Home
        </Link>
      </div>

      {/* Mostrar tutorial solo en pasos 8 y 9 */}
      {tutorialStep > 0 && <Tutorial step={tutorialStep} />}
    </div>
  );
};

export default EmergencyContacts;
