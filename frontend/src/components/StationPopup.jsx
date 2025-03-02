import React from "react";
import LikeButton from "./LikeButton";

const StationPopup = ({ station, onFavoriteChange }) => {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span>{station.name}</span>
      <LikeButton stationId={station.id} onFavoriteChange={onFavoriteChange} />
    </div>
  );
};

export default StationPopup;
