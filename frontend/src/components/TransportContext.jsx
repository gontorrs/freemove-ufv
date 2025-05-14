import React, { createContext, useContext, useState, useEffect } from "react";

// Crea el contexto
const TransportContext = createContext();

// Hook para acceder fácilmente
export const useTransport = () => useContext(TransportContext);

// Provider global
export const TransportProvider = ({ children }) => {
  const [transportModes, setTransportModes] = useState(() => {
    const stored = localStorage.getItem("transportModes");
    return stored ? JSON.parse(stored) : { metro: true, bus: false };
  });

  useEffect(() => {
    localStorage.setItem("transportModes", JSON.stringify(transportModes));
  }, [transportModes]);

  return (
    <TransportContext.Provider value={{ transportModes, setTransportModes }}>
      {children}
    </TransportContext.Provider>
  );
};