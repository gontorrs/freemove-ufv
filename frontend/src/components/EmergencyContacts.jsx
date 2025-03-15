import React from "react";
import { Link } from "react-router-dom";
import EmergencyContactCard from "./EmergencyContactCard";

const emergencyContacts = [
  { id: 1, name: "Susan Light", relation: "Mom", phone: "+34 999999999" },
  { id: 2, name: "James Brown", relation: "Dad", phone: "+34 999999999" },
  { id: 3, name: "Jon Sanders", relation: "Grandad", phone: "+34 999999999" },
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

      <Link to="/" style={styles.backLink}>🔙 Go Back Home</Link>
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
