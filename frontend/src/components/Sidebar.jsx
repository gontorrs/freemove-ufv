// Import necessary libraries and components
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaHeart,
  FaUser,
  FaCog,
  FaExclamationTriangle,
  FaBars,
  FaTimes,
  FaSignInAlt,
  FaSignOutAlt
} from "react-icons/fa"; 
import { useFontSize } from "./FontSizeContext.jsx";
import "../index.css"; 

// Sidebar component with toggleable menu
const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false); // State to track if sidebar is open
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Track login status
  const { fontSize } = useFontSize(); // Access global font size
  const navigate = useNavigate();
  const location = useLocation(); // Add location to trigger effect on navigation

  // Check if user is logged in whenever location changes or sidebar opens
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };
    
    // Check login status on mount and when location changes
    checkLoginStatus();
    
    // Add event listener to check login status when storage changes
    // This helps update the sidebar if user logs in/out in another tab
    window.addEventListener('storage', checkLoginStatus);
    
    // Cleanup event listener
    return () => {
      window.removeEventListener('storage', checkLoginStatus);
    };
  }, [location, isOpen]); // Re-run when location changes or sidebar opens

  // Toggle sidebar open/close
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    // Dispatch both logout and tokenChange events to notify all components
    window.dispatchEvent(new Event('logout'));
    window.dispatchEvent(new Event('tokenChange'));
    setIsLoggedIn(false);
    // Close the sidebar after logout
    setIsOpen(false);
    // Navigate to home page after logout
    navigate("/");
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
          {/* Home is always accessible */}
          <li>
            <Link
              to="/"
              className="sidebar-nav-item"
              style={{ fontSize: `${fontSize}px` }}
              onClick={() => setIsOpen(false)}
            >
              🏠 Home
            </Link>
          </li>
          
          {/* Profile is available to all users for accessibility settings */}
          <li>
            <Link
              to="/profile"
              className="sidebar-nav-item"
              style={{ fontSize: `${fontSize}px` }}
              onClick={() => setIsOpen(false)}
            >
              🔎 Accessibility
            </Link>
          </li>

          {/* Authentication status dependent items */}
          {isLoggedIn ? (
            <>
              {/* Menu items for logged-in users */}
              <li>
                <Link
                  to="/favorites"
                  className="sidebar-nav-item"
                  style={{ fontSize: `${fontSize}px` }}
                  onClick={() => setIsOpen(false)}
                >
                  ❤️ Favorites
                </Link>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="sidebar-nav-item"
                  style={{ fontSize: `${fontSize}px` }}
                  onClick={() => setIsOpen(false)}
                >
                  ⚙️ Transport Settings
                </Link>
              </li>
              <li>
                <Link
                  to="/emergency-contacts"
                  className="sidebar-nav-item"
                  style={{ fontSize: `${fontSize}px` }}
                  onClick={() => setIsOpen(false)}
                >
                  🚨 Emergency Contacts
                </Link>
              </li>
              {/* Logout button */}
              <li>
                <button
                  onClick={handleLogout}
                  className="sidebar-nav-item"
                  style={{ 
                    fontSize: `${fontSize}px`,
                    width: '100%',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer' 
                  }}
                >
                  🚪 Logout
                </button>
              </li>
            </>
          ) : (
            <>
              {/* Login/Register items for non-authenticated users */}
              <li>
                <Link
                  to="/login"
                  className="sidebar-nav-item"
                  style={{ fontSize: `${fontSize}px` }}
                  onClick={() => setIsOpen(false)}
                >
                  🔑 Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="sidebar-nav-item"
                  style={{ fontSize: `${fontSize}px` }}
                  onClick={() => setIsOpen(false)}
                >
                  📝 Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
