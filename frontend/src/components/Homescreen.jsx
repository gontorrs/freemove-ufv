import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import LikeButton from "./LikeButton";
//import Tutorial from "./Tutorial.jsx";

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const HomeScreen = () => {
  const { fontSize } = useFontSize();
  const [metroStations, setMetroStations] = useState([]);

  // Llamada al back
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
  // const [tutorialStep, setTutorialStep] = useState(() => {
  //   const tutorialCompleted = localStorage.getItem("tutorialCompleted");
  //   return tutorialCompleted ? 0 : 1; // Si ya se completó, no mostrar el tutorial
  // });

  // const handleTutorialClick = () => {
  //   setTutorialStep((prevStep) => {
  //     if (prevStep === 9) {
  //       localStorage.setItem("tutorialCompleted", "true"); // Guardar estado de completado
  //       return 0; // Ocultar tutorial después del último paso
  //     }
  //     return prevStep + 1;
  //   });
  // };

  // useEffect(() => {
  //   if (tutorialStep > 0) {
  //     document.addEventListener("click", handleTutorialClick);
  //   }
  //   return () => {
  //     document.removeEventListener("click", handleTutorialClick);
  //   };
  // }, [tutorialStep]);

  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        height: "100vh",
        width: "100vw",
        backgroundColor: "var(--bg-color)",
      }}
    >
      <h1 style={{ color: "var(--text-color)" }}>🏙️ Madrid Metro Map</h1>

      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{ height: "85vh", width: "97.5%" }}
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

                    const alertsElement = document.getElementById(`alerts-${index}`);
                    if (alertsElement) {
                      alertsElement.innerHTML = alerts.length
                        ? alerts.map((a) => `🔔 ${a}`).join("<br>")
                        : "✅ Sin alertas activas.";
                    }
                  },
                }}
              >
                <h3>{station.name}</h3>
                <p>
                  📍 Lat: {station.coordinates[0]}, Lng: {station.coordinates[1]}
                </p>
                <p>🚇 Línea(s): {station.lines.join(", ")}</p>
                <div id={`alerts-${index}`} style={{ marginTop: "5px", fontWeight: "bold" }}>
                  Cargando alertas...
                </div>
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
          <p style={{ color: "var(--text-color)", textAlign: "center" }}>
            Cargando estaciones...
          </p>
        )}
      </MapContainer>
      {/* {tutorialStep > 0 && <Tutorial step={tutorialStep} />} */}
    </div>
  );
};

export default HomeScreen;