// Import necessary libraries and components
import { useEffect, useState } from 'react';
import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";
import { Link, useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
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

  const handleLogin = () => {
    navigate('/login');
  };

  const handleRegister = () => {
    navigate('/register');
  };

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
        <span role="img" aria-label="profile">🔎</span> Accessibility
      </h1>      {/* Show login prompt for non-authenticated users */}      {!isAuthenticated && (
        <div style={{
          marginBottom: "1.5rem",
          border: '2px solid var(--text-color)',
          borderRadius: '0.5rem',
          padding: '1rem'
        }}>
          <p style={{ fontSize: `${fontSize}px`, fontWeight: "bold", marginBottom: '0.5rem', color: 'var(--text-color)' }}>
            ⚠️You're currently using the app as a guest. Some features like favorites and alerts require an account.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="button-accessible" onClick={handleLogin}>
              Login
            </button>

            <button className="button-accessible" onClick={handleRegister}>
              Create Account
            </button>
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
          Increase Text Size
        </button>
        <button className="button-accessible" onClick={decreaseFontSize}>
          Decrease Text Size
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

    </div>
  );
};

export default Profile;
