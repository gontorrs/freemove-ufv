// Import necessary libraries and components
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHome,
  FaHeart,
  FaUser,
  FaCog,
  FaExclamationTriangle,
  FaBars,
  FaTimes,
} from "react-icons/fa"; 
import { useFontSize } from "./FontSizeContext.jsx";
import "../index.css"; 

// Sidebar component with toggleable menu
const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false); // State to track if sidebar is open
  const { fontSize } = useFontSize(); // Access global font size

  // Toggle sidebar open/close
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div>
      {/* Menu toggle button (hamburger or close icon) */}
      <button onClick={toggleSidebar} className="sidebar-menu-button">
        {isOpen ? <FaTimes size={25} /> : <FaBars size={25} />}
      </button>

      {/* Sidebar content container */}
      <div className={`sidebar-container ${isOpen ? "open" : ""}`}>
        {/* Title */}
        <h2 className="sidebar-title" style={{ fontSize: `${fontSize}px` }}>
          Menu
        </h2>

        {/* Navigation list */}
        <ul className="sidebar-nav-list">
          {[
            { path: "/", label: "🏠 Home" },
            { path: "/favorites", label: "❤️ Favorites" },
            { path: "/profile", label: "👤 Profile" },
            { path: "/settings", label: "⚙️ Settings" },
            { path: "/emergency-contacts", label: "🚨 Emergency Contacts" },
          ].map((item, index) => (
            <li key={index}>
              <Link
                to={item.path}
                className="sidebar-nav-item"
                style={{ fontSize: `${fontSize}px` }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
