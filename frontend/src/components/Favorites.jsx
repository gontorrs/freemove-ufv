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
        backgroundColor: "#181818",
      }}
    >
      <div style={{ padding: "10px", textAlign: "center" }}>
        <Link
          to="/"
          style={{
            fontSize: `${fontSize}px`,
            textDecoration: "none",
            color: "#007bff",
          }}
        >
          🔙 Go Back Home
        </Link>
      </div>

      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{ height: "90vh", width: "100%" }}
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
        ))}
      </MapContainer>
    </div>
  );
};

export default Favorites;