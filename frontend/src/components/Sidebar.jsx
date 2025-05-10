import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaHome, FaHeart, FaUser, FaCog, FaExclamationTriangle, FaBars, FaTimes } from "react-icons/fa"; // Iconos
import { useFontSize } from "./FontSizeContext.jsx";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { fontSize } = useFontSize();

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div>
      <button onClick={toggleSidebar} style={styles.menuButton}>
        {isOpen ? <FaTimes size={25} /> : <FaBars size={25} />}
      </button>

      <div style={{ ...styles.sidebar, right: isOpen ? "0" : "-250px" }}>
        <h2 style={{ ...styles.title, fontSize: `${fontSize}px` }}>Menu</h2>
        <ul style={styles.navList}>
          {[
            { path: "/", label: "🏠 Home" },
            { path: "/favorites", label: "❤️ Favorites" },
            { path: "/profile", label: "👤 Profile" },
            { path: "/settings", label: "⚙️ Settings" },
            { path: "/emergency-contacts", label: "🚨 Emergency Contacts" },
          ].map((item, index) => (
            <li key={index}>
              <Link to={item.path} style={{ ...styles.navItem, fontSize: `${fontSize}px` }}>
                {item.icon} {item.label}
              </Link>
            </li>
          ))}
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
    right: "15px",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    zIndex: 1000,
    color: "var(--text-color)",
  },
  sidebar: {
    position: "fixed",
    top: "0",
    right: "-250px",
    width: "250px",
    height: "100vh",
    paddingTop: "20px",
    transition: "right 0.3s ease",
    zIndex: 999,
    backgroundColor: "var(--sidebar-bg)", // Fixed camelCase
    color: "var(--button-text)",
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
    color: "var(--button-text)",
    padding: "15px 20px",
    transition: "background 0.3s",
  },
  icon: {
    marginRight: "10px",
  },
};

export default Sidebar;