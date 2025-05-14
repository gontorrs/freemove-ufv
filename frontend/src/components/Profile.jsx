// Import necessary libraries and components
import { useEffect, useState } from 'react';
import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";
import { Link } from "react-router-dom";

const Profile = () => {
  // Get font size state and handlers from context
  const { fontSize, increaseFontSize, decreaseFontSize } = useFontSize();
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  // Function to apply selected color theme
  const handleThemeChange = (theme) => {
    document.body.className = '';
    document.body.classList.add(`color-theme-${theme}`);
    localStorage.setItem('colorTheme', theme);
  };

  // Function to apply selected color theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('colorTheme') || 'default';
    document.body.className = '';
    document.body.classList.add(`color-theme-${savedTheme}`);
  }, []);

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-color)',
        color: 'var(--text-color)',
        minHeight: '100vh',
        padding: '1rem',
      }}
    >
      <h1 style={{ fontSize: `${fontSize + 8}px`, fontWeight: "bold" }}>
        <span role="img" aria-label="profile">🧑‍💼</span> Profile & Accessibility
      </h1>
      
      {/* Show login prompt for non-authenticated users */}
      {!isAuthenticated && (
        <div style={{
          backgroundColor: "var(--accent-color)",
          color: "#fff",
          padding: "0.75rem",
          borderRadius: "0.5rem",
          marginBottom: "1.5rem",
        }}>
          <p style={{ fontSize: `${fontSize}px`, marginBottom: '0.5rem' }}>
            You're currently using the app as a guest. Some features like favorites and alerts require an account.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link
              to="/login"
              style={{
                backgroundColor: "#fff",
                color: "var(--accent-color)",
                padding: "0.5rem 1rem",
                borderRadius: "0.375rem",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              Login
            </Link>
            <Link
              to="/register"
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                color: "#fff",
                padding: "0.5rem 1rem",
                borderRadius: "0.375rem",
                textDecoration: "none",
                fontWeight: "600",
                border: "1px solid #fff",
              }}
            >
              Create Account
            </Link>
          </div>
        </div>
      )}
      
      {/* Font size controls */}
      <h2 style={{ fontSize: `${fontSize + 4}px`, fontWeight: "bold", marginBottom: '1rem' }}>
        Text Size
      </h2>
      <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
        Adjust the text size for better readability.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <button className="button-accessible" onClick={increaseFontSize}>
          + Increase Text Size
        </button>
        <button className="button-accessible" onClick={decreaseFontSize}>
          - Decrease Text Size
        </button>
      </div>

      {/* Theme selector */}
      <h2 style={{ fontSize: `${fontSize + 4}px`, fontWeight: "bold", marginBottom: '1rem' }}>
        Color Theme
      </h2>
      <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
        Choose a color theme that works best for your needs.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button onClick={() => handleThemeChange('default')} className="button-accessible">Default</button>
        <button onClick={() => handleThemeChange('high-contrast')} className="button-accessible">High Contrast</button>
        <button onClick={() => handleThemeChange('protanopia')} className="button-accessible">Protanopia</button>
        <button onClick={() => handleThemeChange('deuteranopia')} className="button-accessible">Deuteranopia</button>
        <button onClick={() => handleThemeChange('tritanopia')} className="button-accessible">Tritanopia</button>
      </div>
      
      {/* Only show user-specific settings when logged in */}
      {isAuthenticated && (
        <>
          <h2 style={{ fontSize: `${fontSize + 4}px`, fontWeight: "bold", marginTop: '2rem', marginBottom: '1rem' }}>
            Account Settings
          </h2>
          <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
            Manage your account preferences and information.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              to="/settings"
              style={{
                backgroundColor: "var(--button-bg)",
                color: "var(--button-text)",
                padding: "0.75rem 1.25rem",
                borderRadius: "0.5rem",
                textDecoration: "none",
                fontWeight: "600",
                display: "inline-block",
              }}
            >
              ⚙️ Advanced Settings
            </Link>
            <Link
              to="/emergency-contacts"
              style={{
                backgroundColor: "var(--button-bg)",
                color: "var(--button-text)",
                padding: "0.75rem 1.25rem",
                borderRadius: "0.5rem",
                textDecoration: "none",
                fontWeight: "600",
                display: "inline-block",
              }}
            >
              🚨 Emergency Contacts
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
