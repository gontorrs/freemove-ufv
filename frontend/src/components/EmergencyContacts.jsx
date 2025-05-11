import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import EmergencyContactCard from "./EmergencyContactCard";
//import Tutorial from "../components/Tutorial";

const emergencyContacts = [
  { id: 1, name: "Susan Light", relation: "Mom", phone: "+34 999999999" },
  { id: 2, name: "James Brown", relation: "Dad", phone: "+34 999999999" },
  { id: 3, name: "Jon Sanders", relation: "Grandad", phone: "+34 999999999" },
];

const EmergencyContacts = () => {
  // const [tutorialStep, setTutorialStep] = useState(() => {
  //   const tutorialCompleted = localStorage.getItem("tutorialCompleted");
  //   return tutorialCompleted ? 0 : 8; // Si está completado, no mostrar el tutorial
  // });


  // useEffect(() => {
  //   if (tutorialStep === 0) return;

  //   const handleTutorialClick = () => {
  //     setTutorialStep((prevStep) => {
  //       if (prevStep === 9) {
  //         localStorage.setItem("tutorialCompleted", "true");
  //         return 0;
  //       }
  //       return prevStep + 1;
  //     });
  //   };

  //   document.addEventListener("click", handleTutorialClick);
  //   return () => {
  //     document.removeEventListener("click", handleTutorialClick);
  //   };
  // }, [tutorialStep]);
  return (
    <div style={{ padding: "10px" }}>
      <h2 style={styles.title}>🚨 Emergency Contacts</h2>
  
      <div style={styles.cardContainer}>
        {emergencyContacts.map((contact) => (
          <EmergencyContactCard key={contact.id} contact={contact} />
        ))}
      </div>
  
      {/* Mostrar tutorial solo en pasos 8 y 9
      {tutorialStep > 0 && <Tutorial step={tutorialStep} />} */}
    </div> /* Corrected closing tag */
  );
};

// Estilos en línea
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    height: "100vh",
    background: "#181818",
    color: "var(--text-color)",
    paddingTop: "20px",
  },
  title: {
    fontSize: "24px",
    marginBottom: "20px",
  },
  cardContainer: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "15px",
  },
  backLink: {
    textDecoration: "none",
    fontSize: "18px",
    color: "var(--text-color)",
    marginTop: "20px",
  },
};

export default EmergencyContacts;