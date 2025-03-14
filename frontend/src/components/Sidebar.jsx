import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaHome, FaHeart, FaUser, FaCog, FaExclamationTriangle, FaBars, FaTimes } from "react-icons/fa"; // Iconos

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div>
      {/* Botón para abrir/cerrar el menú en móviles (ahora en la derecha) */}
      <button onClick={toggleSidebar} style={styles.menuButton}>
        {isOpen ? <FaTimes size={25} /> : <FaBars size={25} />}
      </button>

      {/* Menú lateral (Ahora en la derecha) */}
      <div style={{ ...styles.sidebar, right: isOpen ? "0" : "-250px" }}>
        <h2 style={styles.title}>Menu</h2>
        <ul style={styles.navList}>
          <li>
            <Link to="/" style={styles.navItem}>
              <FaHome style={styles.icon} /> Home
            </Link>
          </li>
          <li>
            <Link to="/favorites" style={styles.navItem}>
              <FaHeart style={styles.icon} /> Favorites
            </Link>
          </li>
          <li>
            <Link to="/profile" style={styles.navItem}>
              <FaUser style={styles.icon} /> Profile
            </Link>
          </li>
          <li>
            <Link to="/settings" style={styles.navItem}>
              <FaCog style={styles.icon} /> Settings
            </Link>
          </li>
          <li>
            <Link to="/emergency-contacts" style={styles.navItem}>
              <FaExclamationTriangle style={styles.icon} /> Emergency Contacts
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

// Estilos en línea para Sidebar a la derecha
const styles = {
  menuButton: {
    position: "fixed",
    top: "15px",
    right: "15px", // 🔥 Mueve el botón a la derecha
    background: "transparent",
    border: "none",
    cursor: "pointer",
    zIndex: 1000,
    color: "white",
  },
  sidebar: {
    position: "fixed",
    top: "0",
    right: "-250px", // 🔥 Ahora se oculta a la derecha
    width: "250px",
    height: "100vh",
    background: "#222",
    color: "white",
    paddingTop: "20px",
    transition: "right 0.3s ease", // 🔥 Ahora usa "right" en lugar de "left"
    zIndex: 999,
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
  },
  navList: {
    listStyle: "none",
    padding: "0",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
    color: "white",
    padding: "15px 20px",
    fontSize: "18px",
    transition: "background 0.3s",
  },
  icon: {
    marginRight: "10px",
  },
};

export default Sidebar;
