import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import { useFontSize } from "../context/FontSizeContext.jsx";
import Tutorial from "../components/Tutorial";
import StationPopup from "./StationPopup";
import API_URL from "../App.jsx"; // ✅ Importa la URL del backend

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const HomeScreen = () => {
  const { fontSize } = useFontSize();
  const [metroStations, setMetroStations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [tutorialStep, setTutorialStep] = useState(() => {
    const tutorialCompleted = localStorage.getItem("tutorialCompleted");
    return tutorialCompleted ? 0 : 1;
  });

  // 🚀 Obtener estaciones desde el backend
  useEffect(() => {
    fetch(`${API_URL}/stations`)
      .then(response => response.json())
      .then(data => {
        if (data.stations) {
          setMetroStations(data.stations);
        }
      })
      .catch(error => console.error("Error fetching stations:", error));
  }, []);

  // 📌 Cargar favoritos desde LocalStorage
  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(storedFavorites);
  }, []);

  const handleFavoriteChange = (updatedFavorites) => {
    setFavorites(updatedFavorites);
  };

  const handleTutorialClick = () => {
    setTutorialStep((prevStep) => {
      if (prevStep === 5) {
        localStorage.setItem("tutorialCompleted", "true");
        return 0;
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
    <div style={{ fontSize: `${fontSize}px`, height: "100vh", width: "100vw", backgroundColor: "#181818" }}>
      <h1>🏙️ City Navigation</h1>

      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <Link to="/favorites" style={{ fontSize: `${fontSize}px`, textDecoration: "none", color: "#007bff" }}>
          View Favorites
        </Link>
      </div>

      <MapContainer center={[40.4283, -3.7070]} zoom={14} style={{ height: "85vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />

        {/* Mostrar tutorial si está activo */}
        {tutorialStep > 0 && <Tutorial step={tutorialStep} />}

        {/* 📌 Renderizar estaciones del backend */}
        {metroStations.length > 0 ? (
          metroStations.map((station, index) => (
            <Marker
              key={index}
              position={station.coordinates}
              icon={metroIcon}
            >
              <Popup>
                <StationPopup station={station} onFavoriteChange={handleFavoriteChange} />
              </Popup>
            </Marker>
          ))
        ) : (
          <p style={{ color: "white", textAlign: "center" }}>Cargando estaciones...</p>
        )}
      </MapContainer>
    </div>
  );
};

export default HomeScreen;
