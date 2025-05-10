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


// const styles = {
//   card: {
//     background: "#222",
//     color: "var(--text-color)",
//     padding: "15px",
//     borderRadius: "10px",
//     textAlign: "center",
//     boxShadow: "0 4px 8px rgba(255, 255, 255, 0.2)",
//     width: "250px",
//     margin: "10px",
//     textDecoration: "none",
//     display: "block",
//     transition: "transform 0.2s ease-in-out",
//     cursor: "pointer",
//   },
//   name: {
//     margin: "0",
//     fontSize: "20px",
//   },
//   relation: {
//     margin: "5px 0",
//     fontSize: "16px",
//     color: "var(--text-color)",
//   },
//   phone: {
//     margin: "5px 0",
//     fontSize: "18px",
//     fontWeight: "bold",
//   },
// };

// export default EmergencyContactCard;
