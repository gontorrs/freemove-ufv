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
  const [loading, setLoading] = useState(false);
  const normalize = (text) =>
    text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();
  const knownStationNames = new Set(metroStations.map(st => normalize(st.name)));
  const missingStations = ruta?.coordinates
    ? Object.entries(ruta.coordinates)
      .filter(([name]) => !knownStationNames.has(normalize(name)))
      .map(([name, coords]) => ({
        name,
        lat: coords.lat,
        lng: coords.lng
      }))
    : [];
  const linesByStation = {};
  ruta?.segments?.forEach(segment => {
    segment.stations.forEach(stationName => {
      const normName = normalize(stationName);
      if (!linesByStation[normName]) linesByStation[normName] = new Set();
      linesByStation[normName].add(segment.line);
    });
  });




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
      <div className="search-box-container">
        <input
          type="text"
          placeholder="Origin"
          value={origen}
          onChange={(e) => setOrigen(e.target.value)}
        />
        <input
          type="text"
          placeholder="Destination"
          value={destino}
          onChange={(e) => setDestino(e.target.value)}
        />
        <button
          onClick={async () => {
            if (!origen || !destino) {
              alert("Introduce origin and destination.");
              return;
            }
            setLoading(true);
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
                console.log("✅ Trip Received:", data);
              }
            } catch (err) {
              alert("Error when searching for trip.");
              console.error(err);
            } finally {
              setLoading(false); // ✅ Esto es CLAVE
            }
          }}
        >
          Buscar ruta
        </button>
      </div>
      {loading && (
        <div style={{ margin: "1rem auto" }}>
          <div className="spinner" />
          <p style={{ textAlign: "center", color: "var(--text-color)" }}>Calculating route...</p>
        </div>
      )}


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
            <h2 style={{ margin: 0 }}>📋 Trip details</h2>
            <p><strong>Total number of stops:</strong> {ruta.total_stops}</p>
            <p><strong>Line changes:</strong> {ruta.total_line_changes}</p>
          </div>

          <div style={{ flex: "3 1 500px" }}>
            {ruta.segments.map((segment, i) => (
              <div key={i} style={{ marginBottom: "1rem" }}>
                <h3 style={{ color: segment.line_color, margin: "0.5rem 0" }}>🚇 {segment.line}</h3>
                <ul style={{ listStyleType: "none", paddingLeft: 0, margin: 0 }}>
                  {segment.stations.map((station, j) => {
                    let symbol = "🟢 Stop";
                    if (j === 0 && i === 0) symbol = "🔵 Origin";
                    else if (j === segment.stations.length - 1 && i === ruta.segments.length - 1) symbol = "🔴 Destination";
                    else if (j === 0 || j === segment.stations.length - 1) symbol = "🔄 Transfer";

                    return (
                      <li key={j} style={{ display: "inline-block", marginRight: "1rem" }}>
                        {symbol} <strong>{station}</strong>
                      </li>
                    );
                  })}
                </ul>

                {/* Línea divisoria + mensaje de transbordo */}
                {i < ruta.segments.length - 1 && (
                  <>
                    <hr style={{
                      border: "none",
                      height: "2px",
                      backgroundColor: "#e74c3c",
                      margin: "1rem 0",
                      width: "100%"
                    }} />
                    <p style={{
                      fontStyle: "italic",
                      fontWeight: "bold",
                      textAlign: "center",
                      marginBottom: "1rem"
                    }}>
                      ⬇️ Transfer to line <span style={{ color: ruta.segments[i + 1].line_color }}>{ruta.segments[i + 1].line}</span>
                    </p>
                  </>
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
        {missingStations.map((station, index) => (
          <Marker
            key={`missing-${index}`}
            position={[station.lat, station.lng]}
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

                  const alertsElement = document.getElementById(`alerts-missing-${index}`);
                  if (alertsElement) {
                    alertsElement.innerHTML = alerts.length
                      ? alerts.map((a) => `🔔 ${a}`).join("<br>")
                      : "No alerts reported.";
                  }
                },
              }}
            >
              <h3>{station.name}</h3>
              <p>📍 Lat: {station.lat}, Lng: {station.lng}</p>
              <p>🚇 Line(s): {
                Array.from(linesByStation[normalize(station.name)] || []).join(", ")
              }</p>
              <p style={{ fontStyle: "italic", color: "#888" }}>
                ⚠️ Station estimated from route (not in base dataset).
              </p>

              {/* Dynamic alerts section */}
              <div id={`alerts-missing-${index}`} style={{ marginTop: "5px", fontWeight: "bold" }}>
                Loading alerts...
              </div>

              {/* Button to report a problem (shows alert options) */}
              <button
                style={{ marginTop: "5px" }}
                onClick={() =>
                  setShowPopUpAlert((prev) => ({ ...prev, [`missing-${index}`]: !prev[`missing-${index}`] }))
                }
              >
                🚨 Is there a problem?
              </button>

              {/* Alert popup shown when user clicks the alert button */}
              {showPopUpAlert[`missing-${index}`] && (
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
                  {!newAlerts[`missing-${index}`] && (
                    <button
                      style={{ display: "block", margin: "2px 0", width: "100%" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setnewAlerts((prev) => ({ ...prev, [`missing-${index}`]: "__Typing__" }));
                      }}
                    >
                      Different problem...
                    </button>
                  )}

                  {/* Input field for custom alert */}
                  {newAlerts[`missing-${index}`] === "__Typing__" && (
                    <>
                      <input
                        type="text"
                        placeholder="Describe the problem..."
                        value={freeTextAlert[`missing-${index}`] || ""}
                        onChange={(e) =>
                          setFreeTextAlert((prev) => ({
                            ...prev,
                            [`missing-${index}`]: e.target.value,
                          }))
                        }
                        style={{ width: "90%", marginTop: "5px" }}
                      />
                      <button
                        style={{ marginTop: "3px" }}
                        onClick={() => {
                          const text = freeTextAlert[`missing-${index}`];
                          if (text) {
                            sendDirectAlert(station.name, text);
                            setShowPopUpAlert((prev) => ({ ...prev, [`missing-${index}`]: false }));
                            setFreeTextAlert((prev) => ({ ...prev, [`missing-${index}`]: "" }));
                            setnewAlerts((prev) => ({ ...prev, [`missing-${index}`]: "" }));
                          }
                        }}
                      >
                        Send
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Like button */}
              <LikeButton stationName={station.name} />
            </Popup>
          </Marker>
        ))}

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