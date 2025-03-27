import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import LikeButton from "./LikeButton";

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const HomeScreen = () => {
  const { fontSize } = useFontSize();
  const [metroStations, setMetroStations] = useState([]);

  // Cargar las estaciones con tiempos directamente desde /stations
  useEffect(() => {
    fetch(`${API_URL}/stations`)
      .then((response) => response.json())
      .then((data) => {
        if (data.stations) {
          setMetroStations(data.stations);
          localStorage.setItem("allStations", JSON.stringify(data.stations));
          console.log("📍 Estaciones cargadas:", data.stations);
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
        center={[40.4283, -3.707]}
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
              position={[station.coordinates[0], station.coordinates[1]]}
              icon={metroIcon}
            >
              <Popup>
                <h3>{station.name}</h3>
                <p>📍 Lat: {station.coordinates[0]}, Lng: {station.coordinates[1]}</p>
                <p>🚇 Línea(s): {station.lines.join(", ")}</p>
                <LikeButton stationName={station.name} />
                <div>
                  <strong>⏱️ Próximos trenes:</strong>
                  {station.times && station.times.length > 0 ? (
                    <ul>
                      {station.times.slice(0, 3).map((time, idx) => (
                        <li key={idx}>
                          {time.line} ➡️ {time.destination} –{" "}
                          {new Date(time.time).toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Sin datos en tiempo real.</p>
                  )}
                </div>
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
