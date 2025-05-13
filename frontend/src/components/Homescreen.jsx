// Import dependencies and components
import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import LikeButton from "./LikeButton";
import { Polyline } from "react-leaflet";

// Define Metro icon
const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const HomeScreen = () => {
  // Context for font size
  const { fontSize } = useFontSize();

  // State variables
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [ruta, setRuta] = useState(null);


  const [metroStations, setMetroStations] = useState([]);
  const [newAlerts, setnewAlerts] = useState({});
  const [showPopUpAlert, setShowPopUpAlert] = useState({});
  const [showPredefinedAlerts, setPredefinedAlerts] = useState([]);
  const [freeTextAlert, setFreeTextAlert] = useState({});

  // Fetch metro stations from API
  useEffect(() => {
    fetch(`${API_URL}/stations`)
      .then((response) => response.json())
      .then((data) => {
        if (data.stations) {
          setMetroStations(data.stations);
          localStorage.setItem("allStations", JSON.stringify(data.stations));
          console.log("📍 Stations loaded:", data.stations);
        }
      })
      .catch((error) => console.error("Error fetching stations:", error));
  }, []);

  // Fetch predefined alerts from API
  useEffect(() => {
    fetch(`${API_URL}/alerts/presets`)
      .then((res) => res.json())
      .then((data) => setPredefinedAlerts(data));
  }, []);

  // Function to send predefined alert to the backend
  const sendDirectAlert = async (stationName, alertText) => {
    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: stationName, alert: alertText }),
    });

    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With you report you are helping other users.");
  };

  // Function to send custom alert after pressing the button
  const sendAlert = async (stationName, index) => {
    const textAlert = newAlerts[index];
    if (!textAlert) return;

    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: stationName, alert: textAlert }),
    });

    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With you report you are helping other users.");

    // Reset the alert input popup
    setShowPopUpAlert((prev) => ({ ...prev, [index]: false }));
    setnewAlerts((prev) => ({ ...prev, [index]: "" }));
  };


  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        minHeight: "100%",
        width: "100%",
        backgroundColor: "var(--bg-color)",
        display: "flex",
        flexDirection: "column",
        padding: "1rem 0"
      }}
    >

      <h1 style={{
        fontSize: `${fontSize + 8}px`,
        fontWeight: "bold",
        color: "var(--text-color)",
        marginBottom: "0.5rem",
      }}>
        🏙️ Madrid Metro Map
      </h1>
      <div
        style={{
          display: "flex",
          flexDirection: window.innerWidth < 768 ? "column" : "row",
          gap: "10px",
          margin: "0 auto 1rem",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          width: "95%",
        }}
      >
        <input
          type="text"
          placeholder="Origen"
          value={origen}
          onChange={(e) => setOrigen(e.target.value)}
          style={{
            padding: "10px",
            fontSize: "1rem",
            width: window.innerWidth < 768 ? "100%" : "200px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
        <input
          type="text"
          placeholder="Destino"
          value={destino}
          onChange={(e) => setDestino(e.target.value)}
          style={{
            padding: "10px",
            fontSize: "1rem",
            width: window.innerWidth < 768 ? "100%" : "200px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={async () => {
            if (!origen || !destino) {
              alert("Introduce origen y destino.");
              return;
            }
            try {
              const res = await fetch(
                `${API_URL}/navigation/${origen.toUpperCase()}/${destino.toUpperCase()}`
              );
              const data = await res.json();
              if (data.detail) {
                alert(data.detail);
                setRuta(null);
              } else {
                setRuta(data);
                console.log("✅ Ruta recibida:", data);
              }
            } catch (err) {
              alert("Error al buscar ruta.");
              console.error(err);
            }
          }}
          style={{
            padding: "10px",
            fontSize: "1rem",
            backgroundColor: "#000",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            width: window.innerWidth < 768 ? "100%" : "auto",
          }}
        >
          Buscar ruta
        </button>
      </div>

      {ruta && ruta.segments && (
        <div
          style={{
            width: "95%",
            margin: "0 auto 1rem",
            padding: "1rem",
            border: "1px solid #ccc",
            borderRadius: "12px",
            backgroundColor: "#fff",
            display: "flex",
            flexDirection: window.innerWidth < 768 ? "column" : "row",
            gap: "1.5rem",
            alignItems: "flex-start",
            justifyContent: "space-between",
            boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
            fontSize: window.innerWidth < 480 ? "0.9rem" : "1rem"
          }}
        >

          <div style={{ flex: "1 1 250px", minWidth: "200px" }}>
            <h2 style={{ margin: 0 }}>📋 Detalles del trayecto</h2>
            <p><strong>Total de paradas:</strong> {ruta.total_stops}</p>
            <p><strong>Cambios de línea:</strong> {ruta.total_line_changes}</p>
          </div>

          <div style={{ flex: "3 1 500px" }}>
            {ruta.segments.map((segment, i) => (
              <div key={i} style={{ marginBottom: "1rem" }}>
                <h3 style={{ color: segment.line_color, margin: "0.5rem 0" }}>🚇 Línea {segment.line}</h3>
                <ul style={{ listStyleType: "none", paddingLeft: 0, margin: 0 }}>
                  {segment.stations.map((station, j) => {
                    let symbol = "🟢 Parada";
                    if (j === 0 && i === 0) symbol = "🔵 Origen";
                    else if (j === segment.stations.length - 1 && i === ruta.segments.length - 1) symbol = "🔴 Destino";
                    else if (j === 0 || j === segment.stations.length - 1) symbol = "🔄 Transbordo";

                    return (
                      <li key={j} style={{ display: "inline-block", marginRight: "1rem" }}>
                        {symbol} <strong>{station}</strong>
                      </li>
                    );
                  })}
                </ul>
                {i < ruta.segments.length - 1 && (
                  <p style={{ fontStyle: "italic" }}>⬇️ Transbordo a línea {ruta.segments[i + 1].line}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{
          width: "95%",
          height: window.innerWidth < 480 ? "48vh" : "60vh",
          margin: "0 auto",
          minHeight: "570px"
        }}
      >


        {/* Tile source: OpenStreetMap */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Map markers for each metro station */}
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
              {/* Popup for each station */}
              <Popup
                eventHandlers={{
                  // When popup is added, fetch current alerts for the station
                  add: async () => {
                    const response = await fetch(`${API_URL}/alerts`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ stations: [station.name] }),
                    });
                    const data = await response.json();
                    const alerts = data[station.name] || [];

                    // Update the popup with the alerts
                    const alertsElement = document.getElementById(`alerts-${index}`);
                    if (alertsElement) {
                      alertsElement.innerHTML = alerts.length
                        ? alerts.map((a) => `🔔 ${a}`).join("<br>")
                        : "No alerts reported.";
                    }
                  },
                }}
              >
                {/* Static station info */}
                <h3>{station.name}</h3>
                <p>
                  📍 Lat: {station.coordinates[0]}, Lng: {station.coordinates[1]}
                </p>
                <p>🚇 Line(s): {station.lines.join(", ")}</p>

                {/* Dynamic alerts section */}
                <div id={`alerts-${index}`} style={{ marginTop: "5px", fontWeight: "bold" }}>
                  Loading alerts...
                </div>

                {/* Button to report a problem (shows alert options) */}
                <button
                  style={{ marginTop: "5px" }}
                  onClick={() =>
                    setShowPopUpAlert((prev) => ({ ...prev, [index]: !prev[index] }))
                  }
                >
                  🚨 Is there a problem?
                </button>

                {/* Alert popup shown when user clicks the alert button */}
                {showPopUpAlert[index] && (
                  <div style={{ marginTop: "5px" }}>
                    <p>Select or write an alert:</p>

                    {/* Predefined alert buttons */}
                    {showPredefinedAlerts.map((alert, i) => (
                      <button
                        key={i}
                        style={{ display: "block", margin: "2px 0", width: "100%" }}
                        onClick={() => sendDirectAlert(station.name, alert)}
                      >
                        {alert}
                      </button>
                    ))}

                    {/* Option to report a different issue (custom input) */}
                    {!newAlerts[index] && (
                      <button
                        style={{ display: "block", margin: "2px 0", width: "100%" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setnewAlerts((prev) => ({ ...prev, [index]: "__Typing__" }));
                        }}
                      >
                        Different problem...
                      </button>
                    )}

                    {/* Input field for custom alert */}
                    {newAlerts[index] === "__Typing__" && (
                      <>
                        <input
                          type="text"
                          placeholder="Describe the problem..."
                          value={freeTextAlert[index] || ""}
                          onChange={(e) =>
                            setFreeTextAlert((prev) => ({
                              ...prev,
                              [index]: e.target.value,
                            }))
                          }
                          style={{ width: "90%", marginTop: "5px" }}
                        />
                        <button
                          style={{ marginTop: "3px" }}
                          onClick={() => {
                            const text = freeTextAlert[index];
                            if (text) {
                              sendDirectAlert(station.name, text);
                              setShowPopUpAlert((prev) => ({ ...prev, [index]: false }));
                              setFreeTextAlert((prev) => ({ ...prev, [index]: "" }));
                              setnewAlerts((prev) => ({ ...prev, [index]: "" }));
                            }
                          }}
                        >
                          Send
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Like button to favorite the station */}
                <LikeButton stationName={station.name} />

                {/* Upcoming train times (limited to 3) */}
                <div>
                  <strong>⏱️ Next trains:</strong>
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
                    <p>Without real time information.</p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))
        ) : (
          // Loading message while stations are being fetched
          <p style={{ color: "var(--text-color)", textAlign: "center" }}>
            Loading stations...
          </p>
        )}
        {ruta && ruta.segments && ruta.segments.length > 0 && (
          ruta.segments.map((segment, i) => {
            console.log("Segment", i, segment);

            const coords = segment.station_coordinates.map(coord => {
              if (!coord || isNaN(coord.lat) || isNaN(coord.lng)) {
                console.warn("Invalid coordinate in segment", segment);
              }
              return [coord.lat, coord.lng];
            });

            return (
              <Polyline
                key={i}
                positions={coords}
                pathOptions={{ color: segment.line_color || "blue", weight: 5 }}
              />
            );
          })
        )}
      </MapContainer>
    </div>
  );
};

export default HomeScreen;