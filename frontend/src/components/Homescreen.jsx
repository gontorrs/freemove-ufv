import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import Tutorial from "../components/Tutorial";

const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

// Botón para marcar/desmarcar favoritos con local storage.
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

    //Refrescamos por si acaso (al papaito)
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

  // Llamada al back
  useEffect(() => {
    fetch(`${API_URL}/stations`)
      .then((response) => response.json())
      .then((data) => {
        if (data.stations) {
          setMetroStations(data.stations);
          localStorage.setItem("allStations", JSON.stringify(data.stations));
        }
      })
      .catch((error) => console.error("Error fetching stations:", error));
  }, []);
  // useEffect(() => {
  //   if (tutorialStep > 0) {
  //     const handleTutorialClick = () => {
  //       setTutorialStep((prevStep) => {
  //         if (prevStep === 9) {
  //           localStorage.setItem("tutorialCompleted", "true");
  //           return 0;
  //         }
  //         return prevStep + 1;
  //       });
  //     };

  //     document.addEventListener("click", handleTutorialClick);
  //     return () => {
  //       document.removeEventListener("click", handleTutorialClick);
  //     };
  //   }
  // }, [tutorialStep]);
  // //Peta con el tutorialde justo
  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        height: "100vh",
        width: "100vw",
        backgroundColor: "#181818",
      }}
    >
      <h1 style={{ color: "white", textAlign: "center" }}>🏙️ Madrid Metro Map prueba con ssh de la rasberry</h1>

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