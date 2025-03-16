import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import StationPopup from "./StationPopup";
import Tutorial from "../components/Tutorial"; // Ajusta la ruta si es necesario

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const metroStations = [
  { id: 1, name: "Quevedo", coords: [40.4336, -3.7038] },
  { id: 2, name: "Noviciado", coords: [40.4243, -3.7070] },
  { id: 3, name: "San Bernardo", coords: [40.4283, -3.7097] },
  { id: 4, name: "Prueba", coords: [40.4216, -3.7079] }
];

const HomeScreen = () => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(storedFavorites);
  }, []);

  const handleFavoriteChange = (updatedFavorites) => {
    setFavorites(updatedFavorites);
  };

  const [tutorialStep, setTutorialStep] = useState(() => {
    const tutorialCompleted = localStorage.getItem("tutorialCompleted");
    return tutorialCompleted ? 0 : 1; // Si ya se completó, no mostrar el tutorial
  });
  
  const handleTutorialClick = () => {
    setTutorialStep((prevStep) => {
      if (prevStep === 5) {
        localStorage.setItem("tutorialCompleted", "true"); // Guardar estado de completado
        return 0; // Ocultar tutorial después del último paso
      }
      return prevStep + 1;
    });
  };
  
  useEffect(() => {
    if (tutorialStep > 0) {
      document.addEventListener("click", handleTutorialClick);
    }
    return () => {
      document.removeEventListener("click", handleTutorialClick);
    };
  }, [tutorialStep]);
  
  

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <div style={{ padding: "10px", textAlign: "center" }}>
        <Link to="/favorites" style={{ textDecoration: "none", fontSize: "18px", color: "#007bff" }}></Link>
      </div>

      <MapContainer center={[40.4283, -3.7070]} zoom={14} style={{ height: "85vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        
        {tutorialStep > 0 && <Tutorial step={tutorialStep} />}

        {metroStations.map((station) => (
          <Marker key={station.id} position={station.coords} icon={metroIcon}>
            <Popup>
              <StationPopup station={station} onFavoriteChange={handleFavoriteChange} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default HomeScreen;
