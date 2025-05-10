import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import LikeButton from "./LikeButton";
import { useFontSize } from "./FontSizeContext.jsx";
//import Tutorial from "./Tutorial.jsx";

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const Favorites = () => {
  const { fontSize } = useFontSize();
  const [allStations, setAllStations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  // const [tutorialStep, setTutorialStep] = useState(() => {
  //   const tutorialCompleted = localStorage.getItem("tutorialCompleted");
  //   return tutorialCompleted ? 0 : 5; // Si está completado, no mostrar el tutorial
  // });

  // Al montar, leemos del localStorage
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

  // Al cambiar "favorites", volvemos a filtrar
  const favoriteStations = allStations.filter((station) =>
    favorites.includes(station.name)
  );

  // Función que se le pasará a LikeButton
  const handleToggleFavorite = (updatedFavorites) => {
    setFavorites(updatedFavorites);
  };

  // const handleTutorialClick = () => {
  //   setTutorialStep((prevStep) => {
  //     if (prevStep === 5) {
  //       return 0;
  //     }
  //     return prevStep < 6 ? prevStep + 1 : 0;
  //   });
  // };

  // useEffect(() => {
  //   if (tutorialStep > 4) {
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
      <div style={{ padding: "10px" }}>
        <h1 style={{ fontSize: `${fontSize + 8}px`, fontWeight: "bold" }}>
          <span role="img" aria-label="profile">❤️</span> Favourites
        </h1>
        <p style={{ fontSize: `${fontSize}px`, marginBottom: '1rem' }}>
          This are your favourite stations. Click on the heart icon to add or remove them from your favourites.
        </p>
      </div>

      <MapContainer
              center={[40.4283, -3.7070]}
              zoom={14}
              style={{ height: "85vh", width: "97.5%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {favoriteStations.map((station, idx) => (
          <Marker
            key={idx}
            position={[station.coordinates[0], station.coordinates[1]]}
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

                  const alertsElement = document.getElementById(`alerts-${idx}`);
                  if (alertsElement) {
                    alertsElement.innerHTML = alerts.length
                      ? alerts.map((a) => `🔔 ${a}`).join("<br>")
                      : "✅ Sin alertas activas.";
                  }
                },
              }}
            >
              <h3>{station.name}</h3>
              <p>📍 Lat: {station.coordinates.join(", ")}</p>
              <p>🚇 Línea(s): {station.lines.join(", ")}</p>
              <div id={`alerts-${idx}`} style={{ marginTop: "5px", fontWeight: "bold" }}>
                Cargando alertas...
              </div>
              <LikeButton
                stationName={station.name}
                onToggleFavorite={handleToggleFavorite}
              />
              <div>
                <strong>⏱️ Próximos trenes:</strong>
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
                  <p>Sin datos en tiempo real.</p>
                )}
              </div>
            </Popup>

          </Marker>
        ))}
      </MapContainer>
      {/* {tutorialStep > 0 && <Tutorial step={tutorialStep} />} */}
    </div>
  );
};

export default Favorites;