import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import StationPopup from "./StationPopup";
import { useFontSize } from "../context/FontSizeContext.jsx"; // ✅ Import font size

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
  { id: 4, name: "Prueba", coords: [40.4216, -3.7079] },
];

const Favorites = () => {
  const { fontSize } = useFontSize(); // ✅ Get font size
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(storedFavorites);
  }, []);

  const handleFavoriteChange = (updatedFavorites) => {
    setFavorites(updatedFavorites);
  };

  const favoriteStations = metroStations.filter((station) => favorites.includes(station.id));

  return (
    <div style={{ fontSize: `${fontSize}px`, height: "100vh", width: "100vw", backgroundColor: "#181818" }}> {/* ✅ Apply font size */}
      <div style={{ padding: "10px", textAlign: "center" }}>
        <Link to="/" style={{ fontSize: `${fontSize}px`, textDecoration: "none", color: "#007bff" }}>
          🔙 Volver al Mapa
        </Link>
      </div>

      <MapContainer center={[40.4283, -3.7070]} zoom={14} style={{ height: "90vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />

        {favoriteStations.map((station) => (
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

export default Favorites;
