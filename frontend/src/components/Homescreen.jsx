// Import dependencies and components
import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";
import LikeButton from "./LikeButton";
import { Link } from "react-router-dom";
import { useTransport } from "./TransportContext";
import { Polyline } from "react-leaflet";

// Add this new component for map controls
const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center && zoom) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  
  return null;
};

// Define Metro icon
const metroIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const normalize = t =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();

const useMergedStations = () => {
  const [stations, setStations] = useState([]);
  const [loadingStations, setLoadingStations] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const richRes = await fetch(`${API_URL}/stations`);
        const richJson = await richRes.json();
        const richMap = new Map(
          (richJson.stations || []).map(s => [normalize(s.name), s])
        );

        const allRes = await fetch(`${API_URL}/allstations`);
        const allJson = await allRes.json();

        const linesRes = await fetch(`${API_URL}/linesJSON`);
        const linesJson = await linesRes.json();

        const linesIndex = {};
        linesJson.forEach(line => {
          line.stations.forEach(station => {
            const key = normalize(station);
            if (!linesIndex[key]) linesIndex[key] = [];
            linesIndex[key].push({ name: line.name, color: line.color });
          });
        });

        const merged = Object.entries(allJson).map(([name, coordsArray]) => {
          const [lat, lng] = coordsArray;
          const key = normalize(name);
          const rich = richMap.get(key);

          const lines = rich?.lines?.length
            ? rich.lines
            : linesIndex[key] || [];

          return {
            name,
            coordinates: [lat, lng],
            lines,
            accessibility: rich?.accessibility ?? 0,
            times: rich?.times ?? [],
            hasRichData: !!rich,
          };
        });

        const finalStations = merged.filter(
          st => !isNaN(st.coordinates[0]) && !isNaN(st.coordinates[1])
        );

        setStations(finalStations);
        localStorage.setItem("allStations", JSON.stringify(finalStations));
        console.log("📍 Stations merged and saved:", finalStations);
      } catch (err) {
        console.error("Error merging stations:", err);
      } finally {
        setLoadingStations(false);
      }
    };

    fetchData();
  }, []);

  return { stations, loadingStations };
};

const HomeScreen = () => {
  // Context for font size
  const { fontSize } = useFontSize();

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const { transportModes } = useTransport();


  // State variables
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [ruta, setRuta] = useState(null);
  const [routeStations, setRouteStations] = useState(new Set());
  const [newAlerts, setnewAlerts] = useState({});
  const [showPopUpAlert, setShowPopUpAlert] = useState({});
  const [showPredefinedAlerts, setPredefinedAlerts] = useState([]);  const [freeTextAlert, setFreeTextAlert] = useState({});
  const [stationAlerts, setStationAlerts] = useState({});  // Check if user is authenticated
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
    };

    // Initial check
    checkAuthStatus();

    // Listen for changes in localStorage
    window.addEventListener('storage', checkAuthStatus);
    
    // Add event listener for custom logout event
    const handleLogout = () => {
      // Immediate state update on logout
      setIsAuthenticated(false);
      // Double-check local storage in case it was cleared
      checkAuthStatus();
    };

    // Create a custom storage event listener for token changes
    const handleTokenChange = () => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
    };

    // Listen for both storage changes and the custom logout event
    window.addEventListener('logout', handleLogout);
    window.addEventListener('tokenChange', handleTokenChange);
    window.addEventListener('storage', checkAuthStatus);

    return () => {
      window.removeEventListener('storage', checkAuthStatus);
      window.removeEventListener('logout', handleLogout);
      window.removeEventListener('tokenChange', handleTokenChange);
    };
  }, []);
  const [loading, setLoading] = useState(false);
  const { stations: metroStations, loadingStations } = useMergedStations();

  const [linesByStation, setLinesByStation] = useState({});

  useEffect(() => {
    if (!loadingStations) {
      const tmp = {};
      metroStations.forEach(st => {
        st.lines.forEach(l => {
          const key = normalize(st.name);
          if (!tmp[key]) tmp[key] = new Set();
          tmp[key].add(l.name ?? l);
        });
      });
      setLinesByStation(tmp);
    }
  }, [loadingStations, metroStations]);


  // Fetch predefined alerts from API
  useEffect(() => {
    fetch(`${API_URL}/alerts/presets`)
      .then((res) => res.json())
      .then((data) => setPredefinedAlerts(data));
  }, []);
  // Function to send predefined alert to the backend
  const sendDirectAlert = async (stationName, alertText, index) => {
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
    if (data.success) {
      const response = await fetch(`${API_URL}/alerts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stations: [stationName] }),
      });
      const alertsData = await response.json();
      const alerts = alertsData[stationName] || [];
      
      // Update both basic and enriched elements
      const enrichedElement = document.getElementById(`alerts-${index}`);
      const basicElement = document.getElementById(`alerts-basic-${index}`);
      
      const alertHtml = alerts.length > 0
        ? alerts.map(a => `🔔 ${a}`).join("<br>")
        : "No alerts reported.";

      if (enrichedElement) {
        enrichedElement.innerHTML = alertHtml;
      }
      if (basicElement) {
        basicElement.innerHTML = alertHtml;
      }

      setStationAlerts(prev => ({
        ...prev,
        [stationName]: true
      }));
      alert("Alert confirmed!");
    }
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
    });    const data = await res.json();
    if (data.success) {
      const element = document.getElementById(`alerts-${index}`);
      if (element) {
        const response = await fetch(`${API_URL}/alerts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stations: [stationName] }),
        });
        const alertsData = await response.json();
        const alerts = alertsData[stationName] || [];
        element.innerHTML = alerts.map(a => `🔔 ${a}`).join("<br>");
        setStationAlerts(prev => ({
          ...prev,
          [stationName]: true
        }));
      }
      alert("Alert confirmed!");
    }

    // Reset the alert input popup
    setShowPopUpAlert((prev) => ({ ...prev, [index]: false }));
    setnewAlerts((prev) => ({ ...prev, [index]: "" }));
  };


  // Add new state variables for station search
  const [stationSearch, setStationSearch] = useState("");
  const [filteredStations, setFilteredStations] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [mapCenter, setMapCenter] = useState([40.4283, -3.7070]);
  const [mapZoom, setMapZoom] = useState(14);

  // Your existing state and hooks...

  // Modify the station search function to only work when button is clicked
  const handleStationSearch = () => {
    if (stationSearch.trim()) {
      setIsSearchActive(true);
      
      // Filter stations based on search term
      const normalized = normalize(stationSearch);
      const results = metroStations.filter(station => 
        normalize(station.name).includes(normalized)
      );
      setFilteredStations(results);
      
      // If there's only one result, center the map on it
      if (results.length === 1) {
        const [lat, lng] = results[0].coordinates;
        setMapCenter([lat, lng]);
        setMapZoom(17); // Closer zoom level for single station
      }
    } else {
      clearSearch();
    }
  };

  // Function to clear search
  const clearSearch = () => {
    setStationSearch("");
    setFilteredStations([]);
    setIsSearchActive(false);
    setMapCenter([40.4283, -3.7070]); // Reset to default center
    setMapZoom(14); // Reset to default zoom
  };

  // Determine which stations to display
  const stationsToDisplay = isSearchActive && filteredStations.length > 0 
    ? filteredStations 
    : (ruta ? metroStations.filter(station => routeStations.has(station.name)) : metroStations);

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
        {!transportModes.metro && (
          <p style={{ color: "#e74c3c", textAlign: "center", marginBottom: "1rem" }}>
            ⚠️ Metro is disabled in Settings. Stations and route search are hidden.
          </p>
        )}
      </h1>      {/* Auth status banner */}
      {!isAuthenticated && (        <div style={{
          color: "var(--text-color)",
          padding: "1rem",
          marginBottom: "1rem",
          borderRadius: "0.5rem",
          textAlign: "center",
          width: "92%",
          margin: "0 auto 1rem auto",
          border: "2px solid var(--text-color)",
        }}>
          <p style={{ margin: 0 }}>
            👋 Welcome to FreeMove!{" "}
            <Link to="/login" style={{ color: "var(--accent-color)", fontWeight: "bold", textDecoration: "underline" }}>
              Login
            </Link>{" "}
            or{" "}
            <Link to="/register" style={{ color: "var(--accent-color)", fontWeight: "bold", textDecoration: "underline" }}>
              Register
            </Link>{" "}
            to save favorites and report issues.
          </p>
        </div>
      )}      {/* Combined search section with route search and station search side by side */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "92%",
        maxWidth: "600px",
        margin: "1rem auto",
        gap: "0.5rem"
      }}>
        {/* Route search section */}
        <div style={{ width: "100%" }}>
          <h3 style={{ 
            color: "var(--text-color)", 
            margin: "0.5rem 0",
            fontSize: `${fontSize + 2}px` 
          }}>
            🚇 Find Route
          </h3>
          
          <input
            type="text"
            placeholder="Origin"
            value={origen}
            onChange={(e) => setOrigen(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              border: "2px solid var(--accent-color)",
              fontSize: `${fontSize}px`,
              backgroundColor: "var(--input-bg)",
              color: "var(--text-color)",
              outline: "none",
              marginBottom: "0.5rem",
              transition: "border-color 0.2s ease, box-shadow 0.2s ease",
            }}
          />
          
          <input
            type="text"
            placeholder="Destination"
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              border: "2px solid var(--accent-color)",
              fontSize: `${fontSize}px`,
              backgroundColor: "var(--input-bg)",
              color: "var(--text-color)",
              outline: "none",
              marginBottom: "0.5rem",
              transition: "border-color 0.2s ease, box-shadow 0.2s ease",
            }}
          />
          
          <button
            style={{
              width: "100%",
              padding: "0.75rem 1.25rem",
              borderRadius: "0.5rem",
              border: "none",
              backgroundColor: "var(--button-bg)",
              color: "var(--button-text)",
              fontSize: `${fontSize}px`,
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                opacity: "0.9",
                transform: "translateY(-1px)",
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.15)"
              }
            }}
            onClick={async () => {
              if (!transportModes.metro) {
                alert("Metro is disabled in Settings. Enable it to search for metro routes.");
                return;
              }
              if (!origen || !destino) {
                alert("Introduce origin and destination.");
                return;
              }
              setLoading(true);
              try {
                const res = await fetch(
                  `${API_URL}/navigation/${origen.toUpperCase()}/${destino.toUpperCase()}`
                );
                const data = await res.json();              if (data.detail) {
                  alert(data.detail);
                  setRuta(null);
                  setRouteStations(new Set());
                } else {
                  setRuta(data);
                  // Collect all stations in the route
                  const stationsInRoute = new Set();
                  data.segments.forEach(segment => {
                    segment.stations.forEach(station => stationsInRoute.add(station));
                  });
                  setRouteStations(stationsInRoute);
                  console.log("✅ Trip Received:", data);
                }
              } catch (err) {
                alert("Error when searching for trip.");
                console.error(err);
              } finally {
                setLoading(false);
              }
            }}
          >
            Search route
          </button>
        </div>
        
        {/* Station search section - moved here and styled as a separate section */}
        <div style={{ 
          width: "100%", 
          marginTop: "1.5rem",
          borderTop: "1px solid var(--border-color)",
          paddingTop: "1rem"
        }}>
          <h3 style={{ 
            color: "var(--text-color)", 
            margin: "0.5rem 0",
            fontSize: `${fontSize + 2}px` 
          }}>
            🔍 Find Station
          </h3>
          
          <div style={{
            display: "flex", 
            alignItems: "center",
            width: "100%", 
            gap: "0.5rem"
          }}>
            <input
              type="text"
              placeholder="Station name..."
              value={stationSearch}
              onChange={(e) => setStationSearch(e.target.value)}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "2px solid var(--accent-color)",
                fontSize: `${fontSize}px`,
                backgroundColor: "var(--input-bg)",
                color: "var(--text-color)",
                outline: "none",
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleStationSearch();
                }
              }}
            />
            
            <button
              onClick={handleStationSearch}
              style={{
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "none",
                backgroundColor: "var(--accent-color)",
                color: "white",
                fontSize: `${fontSize}px`,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Search station"
            >
              🔍
            </button>
            
            {isSearchActive && (
              <button
                onClick={clearSearch}
                style={{
                  padding: "0.75rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  backgroundColor: "#e74c3c",
                  color: "white",
                  fontSize: `${fontSize}px`,
                  cursor: "pointer",
                }}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
          
          {isSearchActive && filteredStations.length === 0 && stationSearch && (
            <div style={{
              color: "#e74c3c",
              width: "100%",
              textAlign: "center",
              padding: "0.5rem",
            }}>
              No stations found matching "{stationSearch}"
            </div>
          )}
          
          {isSearchActive && filteredStations.length > 0 && (
            <div style={{
              color: "var(--accent-color)",
              width: "100%",
              textAlign: "center",
              padding: "0.5rem",
              fontWeight: "bold"
            }}>
              {filteredStations.length === 1 
                ? "1 station found" 
                : `${filteredStations.length} stations found`}
            </div>
          )}
        </div>
      </div>
      
      {/* Loading indicator */}
      {loading && (
        <div style={{ margin: "1rem auto" }}>
          <div className="spinner" />
          <p style={{ textAlign: "center", color: "var(--text-color)" }}>Calculating route...</p>
        </div>
      )}
      
      {/* Route display section */}
      {ruta && ruta.segments && (
        <div style={{ width:"92%",
            margin: "0 auto 1rem",
            padding: "1rem",
            border: "2px solid var(--accent-color)",
            borderRadius: "12px",
            backgroundColor: "var(--card-bg)",
            display: "flex",
            flexDirection: window.innerWidth < 768 ? "column" : "row",
            gap: "1rem",
            alignItems: "flex-start",
            justifyContent: "space-between",
            color: "var(--text-color)",
            fontSize: window.innerWidth < 480 ? "0.9rem" : "1rem",
            maxWidth: "1400px",
          }}
        >         
        <div style={{ flex: "1 1 100px", 
            minWidth:"200px"
          }}>
            <h2 style={{ 
              margin: "0 0 0.5rem 0",
              fontSize: window.innerWidth < 480 ? "1.2rem" : "1.5rem",
              color: "var(--text-color)"
            }}>📋 Trip details</h2>
            <p style={{ margin: "0.5rem 0" }}><strong>Total number of stops:</strong> {ruta.total_stops}</p>
            <p style={{ margin: "0.5rem 0" }}><strong>Line changes:</strong> {ruta.total_line_changes}</p>
          </div>

          <div style={{ flex: "3 1 10px" }}>
            {ruta.segments.map((segment, i) => (
              <div key={i} style={{ marginBottom: "1rem" }}>
                <h3 style={{ color: segment.line_color, margin: "0.5rem 0" }}>🚇 {segment.line}</h3>                <ul style={{ 
                  listStyleType: "none", 
                  paddingLeft: 0, 
                  margin: "0.5rem 0",
                  display: "flex",
                  flexDirection: window.innerWidth < 768 ? "column" : "row",
                  flexWrap: "wrap",
                  gap: "0.5rem"
                }}>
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
      )}      <MapContainer
        center={[40.4283, -3.7070]}
        zoom={14}
        style={{
          width: "92%",
          height: window.innerWidth < 480 ? "48vh" : "60vh",
          margin: "0 auto",
          minHeight: "570px"
        }}
      >
        <MapController center={mapCenter} zoom={mapZoom} />
        
        {/* Tile source: OpenStreetMap */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
          style={{ width: "92%" }}
        />        {!loadingStations && transportModes.metro && stationsToDisplay.map((station, index) => {
          // Only show station if there's no route, or if it's part of the route
          if (ruta && !routeStations.has(station.name)) {
            return null;
          }
          const [lat, lng] = station.coordinates;          // coords siempre iguales
          const normName = normalize(station.name);

          /* ====================== 1) MARCADOR CON INFO ENRIQUECIDA ====================== */
          if (station.hasRichData) {
            return (
              <Marker
                key={index}
                position={[lat, lng]}
                icon={metroIcon}
              >
                <Popup
                  eventHandlers={{
                    add: async () => {
                      const response = await fetch(`${API_URL}/alerts`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ stations: [station.name] }),
                      });                      const data = await response.json();
                      const alerts = data[station.name] || [];
                      const element = document.getElementById(`alerts-${index}`);
                      if (element) {
                        element.innerHTML = alerts.length > 0
                          ? alerts.map(a => `🔔 ${a}`).join("<br>")
                          : "No alerts reported.";
                        setStationAlerts(prev => ({
                          ...prev,
                          [station.name]: alerts.length > 0
                        }));
                      }
                    },
                  }}
                >
                  {/* ---------- POPUP ENRIQUECIDO ---------- */}
                  <h3>{station.name}</h3>
                  <p>📍 Lat: {lat}, Lng: {lng}</p>
                  <p>🚇 Line(s): {station.lines.map(l => l.name ?? l).join(", ")}</p>                  {/* Alertas dinámicas */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 5 }}>                    <div 
                      id={`alerts-${index}`} 
                      style={{ fontWeight: "bold", flex: 1 }}
                    >
                      Loading alerts...
                    </div>
                    {isAuthenticated && stationAlerts[station.name] && (
                      <button
                        style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--button-bg)',
                          color: 'var(--button-text)',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        onClick={async () => {
                          try {
                            const response = await fetch(`${API_URL}/alerts/remove`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ station: station.name })
                            });                            if (response.ok) {
                              const element = document.getElementById(`alerts-${index}`);
                              if (element) {
                                element.innerHTML = "No alerts reported.";
                                setStationAlerts(prev => ({
                                  ...prev,
                                  [station.name]: false
                                }));
                              }
                            }
                          } catch (error) {
                            console.error('Error removing alerts:', error);
                          }
                        }}
                      >
                        🗑️
                      </button>
                    )}
                  </div>

                  {/* Botón de reporte */}
                  <button
                    style={{ marginTop: 5 }}
                    onClick={() => setShowPopUpAlert(p => ({ ...p, [index]: !p[index] }))}
                  >
                    🚨 Is there a problem?
                  </button>

                  {/* Popup de envío de alerta */}
                  {showPopUpAlert[index] && (
                    <div style={{ marginTop: 5 }}>
                      <p>Select or write an alert:</p>

                      {showPredefinedAlerts.map((alert, i) => (
                        <button
                          key={i}
                          style={{ display: "block", margin: "2px 0", width: "100%" }}                          onClick={() => sendDirectAlert(station.name, alert, index)}
                        >
                          {alert}
                        </button>
                      ))}

                      {!newAlerts[index] && (
                        <button
                          style={{ display: "block", margin: "2px 0", width: "100%" }}
                          onClick={e => {
                            e.stopPropagation();
                            e.preventDefault();
                            setnewAlerts(p => ({ ...p, [index]: "__Typing__" }));
                          }}
                        >
                          Different problem...
                        </button>
                      )}

                      {newAlerts[index] === "__Typing__" && (
                        <>
                          <input
                            type="text"
                            placeholder="Describe the problem..."
                            value={freeTextAlert[index] || ""}
                            onChange={e =>
                              setFreeTextAlert(p => ({ ...p, [index]: e.target.value }))
                            }
                            style={{
                              width: "90%",
                              marginTop: 5,
                              padding: "0.75rem",
                              borderRadius: "0.375rem",
                              border: "2px solid var(--accent-color)",
                              backgroundColor: "var(--input-bg)",
                              color: "var(--text-color)",
                              outline: "none"
                            }}
                          />
                          <button
                            style={{ marginTop: 3 }}                            onClick={() => {
                              const text = freeTextAlert[index];
                              if (text) {
                                sendDirectAlert(station.name, text, index);
                                setShowPopUpAlert(p => ({ ...p, [index]: false }));
                                setFreeTextAlert(p => ({ ...p, [index]: "" }));
                                setnewAlerts(p => ({ ...p, [index]: "" }));
                              }
                            }}
                          >
                            Send
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Favoritos */}
                  <LikeButton stationName={station.name} />

                  {/* Próximos trenes */}
                  <div>
                    <strong>⏱️ Next trains:</strong>
                    {station.times && station.times.length ? (
                      <ul>
                        {station.times.slice(0, 3).map((t, i) => (
                          <li key={i}>
                            {t.line} ➡️ {t.destination} –{" "}
                            {new Date(t.time).toLocaleTimeString("es-ES", {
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
            );
          }

          /* ====================== 2) MARCADOR BÁSICO (SOLO lines.json) ====================== */
          return (
            <Marker
              key={`basic-${index}`}
              position={[lat, lng]}
              icon={metroIcon}
            >
              <Popup
                eventHandlers={{
                  add: async () => {
                    const response = await fetch(`${API_URL}/alerts`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ stations: [station.name] }),
                    });                    const data = await response.json();
                    const alerts = data[station.name] || [];
                    const element = document.getElementById(`alerts-basic-${index}`);
                    if (element) {
                      element.innerHTML = alerts.length > 0
                        ? alerts.map(a => `🔔 ${a}`).join("<br>")
                        : "No alerts reported.";
                      setStationAlerts(prev => ({
                        ...prev,
                        [station.name]: alerts.length > 0
                      }));
                    }
                  },
                }}
              >
                {/* ---------- POPUP BÁSICO ---------- */}
                <h3>{station.name}</h3>
                <p>📍 Lat: {lat}, Lng: {lng}</p>
                <p>🚇 Line(s): {Array.from(linesByStation[normName] || []).join(", ")}</p>
                <p style={{ fontStyle: "italic", color: "#888" }}>
                  Live updates not available for this station.
                </p>                {/* Alertas dinámicas */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 5 }}>                  <div 
                    id={`alerts-basic-${index}`} 
                    style={{ fontWeight: "bold", flex: 1 }}
                  >
                    Loading alerts...
                  </div>
                  {isAuthenticated && stationAlerts[station.name] && (
                    <button
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: 'var(--button-bg)',
                        color: 'var(--button-text)',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      onClick={async () => {
                        try {
                          const response = await fetch(`${API_URL}/alerts/remove`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ station: station.name })
                          });
                          if (response.ok) {                              const element = document.getElementById(`alerts-basic-${index}`);
                              if (element) {
                                element.innerHTML = "No alerts reported.";
                                setStationAlerts(prev => ({
                                  ...prev,
                                  [station.name]: false
                                }));
                              }
                          }
                        } catch (error) {
                          console.error('Error removing alerts:', error);
                        }
                      }}
                    >
                      🗑️
                    </button>
                  )}
                </div>

                {/* Botón de reporte */}
                <button
                  style={{ marginTop: 5 }}
                  onClick={() => {
                    if (!isAuthenticated) {
                      if (window.confirm("You need to login to report alerts. Would you like to login now?")) {
                        window.location.href = "/login";
                      }
                    } else {
                      setShowPopUpAlert(p => ({ ...p, [`basic-${index}`]: !p[`basic-${index}`] }))
                    }
                  }}
                >
                  🚨 Is there a problem?
                </button>

                {/* Popup de envío de alerta */}
                {isAuthenticated && showPopUpAlert[`basic-${index}`] && (
                  <div style={{ marginTop: 5 }}>
                    <p>Select or write an alert:</p>

                    {showPredefinedAlerts.map((alert, i) => (
                      <button
                        key={i}                      style={{ display: "block", margin: "2px 0", width: "100%" }}
                      onClick={() => sendDirectAlert(station.name, alert, index)}
                    >
                      {alert}
                    </button>
                  ))}

                  {!newAlerts[`basic-${index}`] && (
                      <button
                        style={{ display: "block", margin: "2px 0", width: "100%" }}
                        onClick={e => {
                          e.stopPropagation();
                          e.preventDefault();
                          setnewAlerts(p => ({ ...p, [`basic-${index}`]: "__Typing__" }));
                        }}
                      >
                        Different problem...
                      </button>
                    )}

                    {newAlerts[`basic-${index}`] === "__Typing__" && (
                      <>
                        <input
                          type="text"
                          placeholder="Describe the problem..."
                          value={freeTextAlert[`basic-${index}`] || ""}
                          onChange={e =>
                            setFreeTextAlert(p => ({
                              ...p,
                              [`basic-${index}`]: e.target.value,
                            }))
                          }
                          style={{ width: "90%", marginTop: 5 }}
                        />
                        <button
                          style={{ marginTop: 3 }}                          onClick={() => {
                            const text = freeTextAlert[`basic-${index}`];
                            if (text) {
                              sendDirectAlert(station.name, text, index);
                              setShowPopUpAlert(p => ({ ...p, [`basic-${index}`]: false }));
                              setFreeTextAlert(p => ({ ...p, [`basic-${index}`]: "" }));
                              setnewAlerts(p => ({ ...p, [`basic-${index}`]: "" }));
                            }
                          }}
                        >
                          Send
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Favoritos */}
                <LikeButton
                  stationName={station.name}
                  requiresAuth={true}
                  isLoggedIn={isAuthenticated}
                />
              </Popup>
            </Marker>
          );
        })}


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