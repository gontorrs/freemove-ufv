// Import dependencies and components
import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import LikeButton from "./LikeButton";
import { Link } from "react-router-dom";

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
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // State variables
  const [metroStations, setMetroStations] = useState([]);
  const [newAlerts, setnewAlerts] = useState({});
  const [showPopUpAlert, setShowPopUpAlert] = useState({});
  const [showPredefinedAlerts, setPredefinedAlerts] = useState([]);  
  const [freeTextAlert, setFreeTextAlert] = useState({});

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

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
    if (!isAuthenticated) {
      // If not authenticated, prompt to log in
      if (window.confirm("You need to login to report alerts. Would you like to login now?")) {
        window.location.href = "/login";
      }
      return;
    }
    
    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: stationName, alert: alertText }),
    });
  
    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With your report you are helping other users.");
  };
  
  // Function to send custom alert after pressing the button
  const sendAlert = async (stationName, index) => {
    if (!isAuthenticated) {
      // If not authenticated, prompt to log in
      if (window.confirm("You need to login to report alerts. Would you like to login now?")) {
        window.location.href = "/login";
      }
      return;
    }
    
    const textAlert = newAlerts[index];
    if (!textAlert) return;
  
    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: stationName, alert: textAlert }),
    });
  
    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With your report you are helping other users.");
    
    // Reset the alert input popup
    setShowPopUpAlert((prev) => ({ ...prev, [index]: false }));
    setnewAlerts((prev) => ({ ...prev, [index]: "" }));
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
      
      {/* Auth status banner */}
      {!isAuthenticated && (
        <div style={{
          backgroundColor: "var(--primary-color)",
          color: "#fff",
          padding: "0.5rem 1rem",
          marginBottom: "1rem",
          borderRadius: "0.5rem",
          textAlign: "center",
          width: "90%",
          margin: "0 auto 1rem auto"
        }}>
          <p>👋 Welcome to FreeMove! <Link to="/login" style={{ color: "#fff", fontWeight: "bold", textDecoration: "underline" }}>Login</Link> or <Link to="/register" style={{ color: "#fff", fontWeight: "bold", textDecoration: "underline" }}>Register</Link> to save favorites and report issues.</p>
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
                  onClick={() => {
                    if (!isAuthenticated) {
                      if (window.confirm("You need to login to report alerts. Would you like to login now?")) {
                        window.location.href = "/login";
                      }
                    } else {
                      setShowPopUpAlert((prev) => ({ ...prev, [index]: !prev[index] }))
                    }
                  }}
                >
                  🚨 Is there a problem?
                </button>

                {/* Alert popup shown when user clicks the alert button */}
                {isAuthenticated && showPopUpAlert[index] && (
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
                <LikeButton 
                  stationName={station.name} 
                  requiresAuth={true}
                  isLoggedIn={isAuthenticated}
                />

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
      </MapContainer>
    </div>
  );
};

export default HomeScreen;