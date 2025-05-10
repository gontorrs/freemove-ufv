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
  const [nuevasAlertas, setNuevasAlertas] = useState({});
  const [mostrarPopupAlerta, setMostrarPopupAlerta] = useState({});
  const [alertasPredefinidas, setAlertasPredefinidas] = useState([]);  
  const [textoLibreAlerta, setTextoLibreAlerta] = useState({});



  // Llamada al back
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

  useEffect(() => {
    fetch(`${API_URL}/alerts/presets`)
      .then((res) => res.json())
      .then((data) => setAlertasPredefinidas(data));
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
  const enviarAlertaDirecta = async (nombreEstacion, alertaTexto) => {
    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: nombreEstacion, alert: alertaTexto }),
    });
  
    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With you report you are helping other users.");
  };
  


  const enviarAlerta = async (nombreEstacion, index) => {
    const textoAlerta = nuevasAlertas[index];
    if (!textoAlerta) return;
  
    const res = await fetch(`${API_URL}/alerts/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ station: nombreEstacion, alert: textoAlerta }),
    });
  
    const data = await res.json();
    alert(data.confirmed ? "Alert confirmed!" : "Thank you! With you report you are helping other users.");
    setMostrarPopupAlerta((prev) => ({ ...prev, [index]: false }));
    setNuevasAlertas((prev) => ({ ...prev, [index]: "" }));
  };  
  
  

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
                        : "No alerts reported.";
                    }
                  },
                }}
              >
                <h3>{station.name}</h3>
                <p>
                  📍 Lat: {station.coordinates[0]}, Lng: {station.coordinates[1]}
                </p>
                <p>🚇 Line(s): {station.lines.join(", ")}</p>
                <div id={`alerts-${index}`} style={{ marginTop: "5px", fontWeight: "bold" }}>
                  Loading alerts...
                </div>
                <button
                  style={{ marginTop: "5px" }}
                  onClick={() =>
                    setMostrarPopupAlerta((prev) => ({ ...prev, [index]: !prev[index] }))
                  }
                >
                  🚨 Is there a problem?
                </button>

                {mostrarPopupAlerta[index] && (
                  <div style={{ marginTop: "5px" }}>
                    <p>Select or write an alert:</p>
                    {alertasPredefinidas.map((alerta, i) => (
                      <button
                        key={i}
                        style={{ display: "block", margin: "2px 0", width: "100%" }}
                        onClick={() => enviarAlertaDirecta(station.name, alerta)}
                      >
                        {alerta}
                      </button>
                    ))}
                    {!nuevasAlertas[index] && (
                      <button
                        style={{ display: "block", margin: "2px 0", width: "100%" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setNuevasAlertas((prev) => ({ ...prev, [index]: "__escribiendo__" }));
                        }}
                      >
                        Different problem...
                      </button>
                    )}

                    {nuevasAlertas[index] === "__escribiendo__" && (
                      <>
                        <input
                          type="text"
                          placeholder="Describe the problem..."
                          value={textoLibreAlerta[index] || ""}
                          onChange={(e) =>
                            setTextoLibreAlerta((prev) => ({
                              ...prev,
                              [index]: e.target.value,
                            }))
                          }
                          style={{ width: "90%", marginTop: "5px" }}
                        />
                        <button
                          style={{ marginTop: "3px" }}
                          onClick={() => {
                            const texto = textoLibreAlerta[index];
                            if (texto) {
                              enviarAlertaDirecta(station.name, texto);
                              setMostrarPopupAlerta((prev) => ({ ...prev, [index]: false }));
                              setTextoLibreAlerta((prev) => ({ ...prev, [index]: "" }));
                              setNuevasAlertas((prev) => ({ ...prev, [index]: "" }));
                            }
                          }}
                        >
                          Send
                        </button>
                      </>
                    )}
                  </div>
                )}

                <LikeButton stationName={station.name} />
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
          <p style={{ color: "var(--text-color)", textAlign: "center" }}>
            Loading stations...
          </p>
        )}
      </MapContainer>
      {/* {tutorialStep > 0 && <Tutorial step={tutorialStep} />} */}
    </div>
  );
};

export default HomeScreen;