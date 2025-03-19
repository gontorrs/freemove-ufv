// src/components/LikeButton.jsx
import React, { useState, useEffect } from "react";

const LikeButton = ({ stationName, onToggleFavorite }) => {
  const [isLiked, setIsLiked] = useState(false);

  // Cargamos el estado inicial desde localStorage
  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setIsLiked(storedFavorites.includes(stationName));
  }, [stationName]);

  const toggleFavorite = () => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let updatedFavorites;

    if (isLiked) {
      // Si ya está, la quitamos
      updatedFavorites = storedFavorites.filter((name) => name !== stationName);
    } else {
      // Si no está, la agregamos
      updatedFavorites = [...storedFavorites, stationName];
    }

    // Guardar en localStorage
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
    // Cambiamos icono local
    setIsLiked(!isLiked);
    
    // Avisar al padre, si nos pasó un callback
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

export default LikeButton;