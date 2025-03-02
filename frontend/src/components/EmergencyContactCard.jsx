import React from "react";

const EmergencyContactCard = ({ contact }) => {
  return (
    <a href={`tel:${contact.phone}`} style={styles.card}>
      <h3 style={styles.name}>{contact.name}</h3>
      <p style={styles.relation}>{contact.relation}</p>
      <p style={styles.phone}>{contact.phone}</p>
    </a>
  );
};

const styles = {
  card: {
    background: "#222",
    color: "white",
    padding: "15px",
    borderRadius: "10px",
    textAlign: "center",
    boxShadow: "0 4px 8px rgba(255, 255, 255, 0.2)",
    width: "250px",
    margin: "10px",
    textDecoration: "none",
    display: "block",
    transition: "transform 0.2s ease-in-out",
    cursor: "pointer",
  },
  name: {
    margin: "0",
    fontSize: "20px",
  },
  relation: {
    margin: "5px 0",
    fontSize: "16px",
    color: "#bbb",
  },
  phone: {
    margin: "5px 0",
    fontSize: "18px",
    fontWeight: "bold",
  },
};

export default EmergencyContactCard;
