import React from "react";
import { Link } from "react-router-dom";
import EmergencyContactCard from "./EmergencyContactCard";

const emergencyContacts = [
  { id: 1, name: "Juan Pérez", relation: "Madre", phone: "+34 999999999" },
  { id: 2, name: "María García", relation: "Madre", phone: "+34 999999999" },
  { id: 3, name: "Carlos López", relation: "Madre", phone: "+34 999999999" },
];

const EmergencyContacts = () => {
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🚨 Emergency Contacts</h2>

      <div style={styles.cardContainer}>
        {emergencyContacts.map((contact) => (
          <EmergencyContactCard key={contact.id} contact={contact} />
        ))}
      </div>

      <Link to="/" style={styles.backLink}>🔙 Volver al Inicio</Link>
    </div>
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
    color: "white",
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
    color: "#007bff",
    marginTop: "20px",
  },
};

export default EmergencyContacts;
