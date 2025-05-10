import React, { useState, useEffect } from "react";

// Componente genérico de "Like"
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

    // Si desde el padre se pasa onToggleFavorite, actualizamos su estado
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
