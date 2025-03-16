import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import { useFontSize } from "../context/FontSizeContext.jsx"; // ✅ Import font size context

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const HomeScreen = () => {
  const { fontSize } = useFontSize(); // ✅ Get font size

  return (
    <div style={{ fontSize: `${fontSize}px`, height: "100vh", width: "100vw", backgroundColor: "#181818" }}> {/* ✅ Apply font size */}
      <h1>🏙️ City Navigation</h1>

      <div style={{ marginTop: "20px" , textAlign: "center" }}>
        <Link to="/favorites" style={{ fontSize: `${fontSize}px`, textDecoration: "none", color: "#007bff" }}>
          View Favorites
        </Link>
      </div>

      <MapContainer center={[40.4283, -3.7070]} zoom={14} style={{ height: "85vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
      </MapContainer>
    </div>
  );
};

export default HomeScreen;
