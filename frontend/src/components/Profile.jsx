// Import necessary libraries and components
import { useEffect, useState } from 'react';
import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";

const Profile = () => {
  // Get font size state and handlers from context
  const { fontSize, increaseFontSize, decreaseFontSize } = useFontSize();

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
      {/* Title */}
      <h1 style={{ fontSize: `${fontSize + 8}px`, fontWeight: "bold" }}>
        <span role="img" aria-label="profile">🧑‍💼</span> Profile Page
      </h1>
      
      {/* Font size controls */}
      <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
        Select the prefered font size.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button className="themed-button" onClick={increaseFontSize}>Increase Font Size</button>
        <button className="themed-button" onClick={decreaseFontSize}>Decrease Font Size</button>
      </div>

      {/* Theme selector */}
      <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
        Select the prefered color theme.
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
