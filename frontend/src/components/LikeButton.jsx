// Import necessary libraries and components
import React, { useState, useEffect } from "react";

// Generic Like button component for managing station favorites
const LikeButton = ({ stationName, onToggleFavorite, requiresAuth = false, isLoggedIn = true }) => {
  const [isLiked, setIsLiked] = useState(false);

  // On component mount or when stationName changes, check localStorage
  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setIsLiked(storedFavorites.includes(stationName));
  }, [stationName]);

  // Function to handle favorite toggle logic
  const toggleFavorite = () => {
    // If authentication is required but user is not logged in
    if (requiresAuth && !isLoggedIn) {
      if (window.confirm("You need to login to save favorites. Would you like to login now?")) {
        window.location.href = "/login";
      }
      return;
    }
    
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let updatedFavorites;

    if (isLiked) {
      // If already liked, remove from favorites
      updatedFavorites = storedFavorites.filter((nm) => nm !== stationName);
    } else {
      // If not liked, add to favorite
      updatedFavorites = [...storedFavorites, stationName];
    }

    // Update localStorage with the new list of favorites
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));

    // Update local state
    setIsLiked(!isLiked);

    // If a callback was passed from the parent, call it with the updated list
    if (onToggleFavorite) {
      onToggleFavorite(updatedFavorites);
    }
  };

  return (
    // Render heart icon depending on favorite state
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
