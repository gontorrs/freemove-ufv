// Import necessary libraries and components
import { useEffect, useState } from 'react';
import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";
import { Link } from "react-router-dom";
import { API_URL } from "../App.jsx"; // Add this import
import { Link, useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  // Get font size state and handlers from context
  const { fontSize, increaseFontSize, decreaseFontSize, setFontSize } = useFontSize();
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
    
    // Load user preferences if authenticated
    if (token) {
      loadUserPreferences();
      loadColorPreference();
    }
  }, []);

  // Load user font size preference from backend
  const loadUserPreferences = async () => {
    try {
      const token = localStorage.getItem("token");
      // Use API_URL instead of relative path
      const response = await fetch(`${API_URL}/users/preferences/font-size`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.font_size) {
          setFontSize(data.font_size);
        }
      } else {
        console.error(`Error loading font size preference: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error loading font size preference:", error);
    }
  };

  // Load user color preference from backend
  const loadColorPreference = async () => {
    try {
      const token = localStorage.getItem("token");
      // Use API_URL instead of relative path
      const response = await fetch(`${API_URL}/users/preferences/color`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.colorblind_type) {
          // Apply saved theme if available
          handleThemeChange(data.colorblind_type, false);
        }
      } else {
        console.error(`Error loading color preference: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error loading color preference:", error);
    }
  };

  // Function to apply selected color theme and save to backend if authenticated
  const handleThemeChange = (theme, saveToBackend = true) => {
    // Apply theme locally
    document.body.className = '';
    document.body.classList.add(`color-theme-${theme}`);
    localStorage.setItem('colorTheme', theme);
    
    // Save to backend if authenticated and requested
    if (isAuthenticated && saveToBackend) {
      updateColorPreference(theme);
    }
  };

  // Function to handle font size increase
  const handleIncreaseFontSize = () => {
    const newSize = fontSize + 1;
    increaseFontSize();
    if (isAuthenticated) {
      updateFontSize(newSize);
    }
  };

  // Function to handle font size decrease
  const handleDecreaseFontSize = () => {
    const newSize = fontSize - 1;
    decreaseFontSize();
    if (isAuthenticated) {
      updateFontSize(newSize);
    }
  };

  // Update font size in the backend
  const updateFontSize = async (newSize) => {
    try {
      const token = localStorage.getItem("token");
      // Use API_URL instead of relative path
      const response = await fetch(`${API_URL}/users/preferences/font-size`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ font_size: newSize })
      });
      
      if (!response.ok) {
        console.error(`Failed to update font size preference: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error updating font size preference:", error);
    }
  };

  // Update color preference in the backend
  const updateColorPreference = async (colorblindType) => {
    try {
      const token = localStorage.getItem("token");
      // Use API_URL instead of relative path
      const response = await fetch(`${API_URL}/users/preferences/color`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ colorblind_type: colorblindType })
      });
      
      if (!response.ok) {
        console.error(`Failed to update color preference: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error updating color preference:", error);
    }
  };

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
        <button className="button-accessible" onClick={handleIncreaseFontSize}>
          Increase Text Size
        </button>
        <button className="button-accessible" onClick={handleDecreaseFontSize}>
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
