import React, { useState, useEffect } from "react";

const LikeButton = ({ stationId, onFavoriteChange }) => {
  const [isLiked, setIsLiked] = useState(false);

  // Cargar favoritos desde localStorage
  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setIsLiked(storedFavorites.includes(stationId));
  }, [stationId]);

  // Función para alternar favoritos
  const toggleFavorite = () => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let updatedFavorites;

    if (isLiked) {
      updatedFavorites = storedFavorites.filter((id) => id !== stationId);
    } else {
      updatedFavorites = [...storedFavorites, stationId];
    }

    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
    setIsLiked(!isLiked);
    
    // Llamamos a la función del padre para actualizar favoritos en la lista
    if (onFavoriteChange) {
      onFavoriteChange(updatedFavorites);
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
      {isLiked ? "❤️" : "🤍"} {/* Cambia entre vacío y rojo */}
    </span>
  );
};

export default LikeButton;
