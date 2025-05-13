// Import necessary libraries and components
import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import LikeButton from "./LikeButton";
import { useFontSize } from "./FontSizeContext.jsx";
import { API_URL } from "../App.jsx";

// Define Metro icon
const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const Favorites = () => {
  // Context for font size
  const { fontSize } = useFontSize();

  // State variables
  const [allStations, setAllStations] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // On mount, load stations and favorites from localStorage
  useEffect(() => {
    const storedStations = localStorage.getItem("allStations");
    if (storedStations) {
      setAllStations(JSON.parse(storedStations));
    }
    const storedFavorites = localStorage.getItem("favorites");
    if (storedFavorites) {
      setFavorites(JSON.parse(storedFavorites));
    }
  }, []);

  // Filter stations to only show the user's favorites
  const favoriteStations = allStations.filter((station) =>
    favorites.includes(station.name)
  );

  // Update favorite list when LikeButton is toggled
  const handleToggleFavorite = (updatedFavorites) => {
    setFavorites(updatedFavorites);
  };

  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        minHeight: "95vh",
        width: "100%",
        backgroundColor: "var(--bg-color)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      {/* Title and intro */}
      <div style={{ padding: "10px" }}>
        <h1
          style={{
            fontSize: `${fontSize + 8}px`,
            fontWeight: "bold",
            marginBottom: "0.5rem",
          }}
        >
          <span role="img" aria-label="profile">
            ❤️
          </span>{" "}
          Favourites
        </h1>
        <p
          style={{
            fontSize: `${fontSize}px`,
            margin: 0,
            lineHeight: "1.4",
            padding: "0 12px",
            wordBreak: "break-word",
            maxWidth: "100%",
          }}
        >
          Your favourite stations. Tap the heart icon to add or remove them.
        </p>
      </div>

      {/* Responsive Map Container */}
      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{
          width: "95%",
          height: window.innerWidth < 480 ? "48vh" : "60vh",
          margin: "0 auto",
          minHeight: "550px",
        }}
      >
        {/* Tile source: OpenStreetMap */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Map markers for each favorite station */}
        {favoriteStations.map((station, idx) => (
          <Marker
            key={idx}
            position={[station.coordinates[0], station.coordinates[1]]}
            icon={metroIcon}
          >
            {/* Popup for each station */}
            <Popup
              eventHandlers={{
                add: async () => {
                  const response = await fetch(`${API_URL}/alerts`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ stations: [station.name] }),
                  });
                  const data = await response.json();
                  const alerts = data[station.name] || [];

                  const alertsElement = document.getElementById(`alerts-${idx}`);
                  if (alertsElement) {
                    alertsElement.innerHTML = alerts.length
                      ? alerts.map((a) => `🔔 ${a}`).join("<br>")
                      : "✅ No alerts reported.";
                  }
                },
              }}
            >
              <h3>{station.name}</h3>
              <p>📍 Lat: {station.coordinates.join(", ")}</p>
              <p>🚇 Line(s): {station.lines.join(", ")}</p>

              <div
                id={`alerts-${idx}`}
                style={{ marginTop: "5px", fontWeight: "bold" }}
              >
                Loading alerts...
              </div>

              {/* Like button to favorite the station */}
              <LikeButton
                stationName={station.name}
                onToggleFavorite={handleToggleFavorite}
              />

              {/* Upcoming train times (limited to 3) */}
              <div>
                <strong>⏱️ Next trains:</strong>
                {station.times && station.times.length > 0 ? (
                  <ul>
                    {station.times.slice(0, 3).map((time, timeIdx) => (
                      <li key={timeIdx}>
                        {time.line} ➡️ {time.destination} –{" "}
                        {new Date(time.time).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Without real-time data.</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default Favorites;
