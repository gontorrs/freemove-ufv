// Import necessary libraries and components
import { createContext, useState, useContext, useEffect } from "react";

// Create the Font Size Context
const FontSizeContext = createContext();

// Provider component
export const FontSizeProvider = ({ children }) => {
  // Get font size from local storage or set a default value
  const getInitialFontSize = () => {
    const savedFontSize = localStorage.getItem("fontSize");
    return savedFontSize ? parseInt(savedFontSize, 10) : 16; 
  };

  const [fontSize, setFontSize] = useState(getInitialFontSize);

  // Store font size in local storage whenever it changes
  useEffect(() => {
    localStorage.setItem("fontSize", fontSize);
  }, [fontSize]);

  // Functions to increase and decrease font size
  const increaseFontSize = () => setFontSize((prev) => Math.min(prev + 2, 24));  
  const decreaseFontSize = () => setFontSize((prev) => Math.max(prev - 2, 12));  

  return (
    <FontSizeContext.Provider value={{ fontSize, increaseFontSize, decreaseFontSize }}>
      {children}
    </FontSizeContext.Provider>
  );
};

export const useFontSize = () => useContext(FontSizeContext);
