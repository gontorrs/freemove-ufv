import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

// Botón para marcar/desmarcar favoritos
const LikeButton = ({ stationName, onToggleFavorite }) => {
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setIsLiked(storedFavorites.includes(stationName));
  }, [stationName]);

  const toggleFavorite = () => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let updatedFavorites;

    if (isLiked) {
      // Quitar de favoritos
      updatedFavorites = storedFavorites.filter((nm) => nm !== stationName);
    } else {
      // Añadir a favoritos
      updatedFavorites = [...storedFavorites, stationName];
    }

    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
    setIsLiked(!isLiked);

    // Avisar al padre si hiciera falta
    if (onToggleFavorite) {
      onToggleFavorite(updatedFavorites);
    }
  };

  return (
    <span
      style={{
        cursor: "pointer",
        color: isLiked ? "red" : "gray",
        fontSize: "20px",
        marginLeft: "8px",
      }}
      onClick={toggleFavorite}
    >
      {isLiked ? "❤️" : "🤍"}
    </span>
  );
};

const HomeScreen = () => {
  const { fontSize } = useFontSize();
  const [metroStations, setMetroStations] = useState([]);

  // Al montar, pedimos las estaciones al backend
  useEffect(() => {
    fetch(`${API_URL}/stations`)
      .then((response) => response.json())
      .then((data) => {
        if (data.stations) {
          setMetroStations(data.stations);
          // Guardar también en localStorage la lista completa
          localStorage.setItem("allStations", JSON.stringify(data.stations));
        }
      })
      .catch((error) => console.error("Error fetching stations:", error));
  }, []);

  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        height: "100vh",
        width: "100vw",
        backgroundColor: "#181818",
      }}
    >
      <h1 style={{ color: "white", textAlign: "center" }}>🏙️ Madrid Metro Map</h1>

      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{ height: "85vh", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {metroStations.length > 0 ? (
          metroStations.map((station, index) => (
            <Marker
              key={index}
              position={[
                station.coordinates[0],
                station.coordinates[1],
              ]}
              icon={metroIcon}
            >
              <Popup>
                <h3>{station.name}</h3>
                <p>
                  📍 Lat: {station.coordinates[0]}, Lng:{" "}
                  {station.coordinates[1]}
                </p>
                <p>🚇 Línea(s): {station.lines.join(", ")}</p>

                {/* Botón de favoritos */}
                <LikeButton stationName={station.name} />
              </Popup>
            </Marker>
          ))
        ) : (
          <p style={{ color: "white", textAlign: "center" }}>
            Cargando estaciones...
          </p>
        )}
      </MapContainer>
    </div>
  );
};

export default HomeScreen;