import { useEffect, useState } from 'react';
import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";

const Profile = () => {
  const { fontSize, increaseFontSize, decreaseFontSize } = useFontSize();

  const handleThemeChange = (theme) => {
    document.body.className = '';
    document.body.classList.add(`color-theme-${theme}`);
    localStorage.setItem('colorTheme', theme);
  };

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
        <span role="img" aria-label="profile">🧑‍💼</span> Profile Page
      </h1>
      <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
        This is your profile settings.
      </p>
      <div className="flex gap-2 mb-4">
        <button onClick={increaseFontSize} className="bg-black text-white px-4 py-2 rounded">
          Increase Font Size
        </button>
        <button onClick={decreaseFontSize} className="bg-black text-white px-4 py-2 rounded">
          Decrease Font Size
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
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
