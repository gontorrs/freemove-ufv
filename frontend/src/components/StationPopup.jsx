import React from "react";

const StationPopup = ({ station }) => {
  return (
    <div>
      <h3>{station.name}</h3>
      <p>📍 Coordenadas: {station.coordinates.join(", ")}</p>
      <p>🚇 Línea(s): {station.lines.map(line => line.name).join(", ")}</p>
    </div>
  );
};

export default StationPopup;
