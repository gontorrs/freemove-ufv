// Import necessary libraries and components
import React, { useState, useEffect } from "react";
import { API_URL } from "../App.jsx"; // Import the API_URL

// Generic Like button component for managing station favorites
const LikeButton = ({ stationName, onToggleFavorite, requiresAuth = false, isLoggedIn = null }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(isLoggedIn);

  // Check authentication status and favorite status when component mounts
  useEffect(() => {
    // Get authentication status from localStorage
    const token = localStorage.getItem("token");
    const authStatus = isLoggedIn !== null ? isLoggedIn : !!token;
    setIsAuthenticated(authStatus);

    if (authStatus) {
      // If authenticated, check favorites from database
      checkFavoriteStatus();
    } else {
      // If not authenticated, check localStorage
      const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
      setIsLiked(storedFavorites.includes(stationName));
    }
  }, [stationName, isLoggedIn]);

  // Check if the station is a favorite in the database
  const checkFavoriteStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/users/favorites`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.favorites.includes(stationName));
      } else {
        console.error("Failed to fetch favorites:", response.status);
        // Fall back to localStorage if API call fails
        const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
        setIsLiked(storedFavorites.includes(stationName));
      }
    } catch (error) {
      console.error("Error fetching favorite status:", error);
      // Fall back to localStorage if there's an error
      const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
      setIsLiked(storedFavorites.includes(stationName));
    }
  };

  // Function to handle favorite toggle logic
  const toggleFavorite = async () => {
    // If authentication is required but user is not logged in
    if (requiresAuth && !isAuthenticated) {
      if (window.confirm("You need to login to save favorites. Would you like to login now?")) {
        window.location.href = "/login";
      }
      return;
    }
    
    // Get current favorites from localStorage for UI consistency
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let updatedFavorites;

    if (isLiked) {
      // If already liked, remove from favorites
      updatedFavorites = storedFavorites.filter((nm) => nm !== stationName);
    } else {
      // If not liked, add to favorite
      updatedFavorites = [...storedFavorites, stationName];
    }

    // Update localStorage immediately for responsive UI
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
    
    // Update local state immediately for responsive UI
    setIsLiked(!isLiked);
    
    // If a callback was passed from the parent, call it with the updated list
    if (onToggleFavorite) {
      onToggleFavorite(updatedFavorites);
    }
    
    // If authenticated, update the database
    if (isAuthenticated) {
      try {
        const token = localStorage.getItem("token");
        
        if (isLiked) {
          // Delete from favorites in database
          await fetch(`${API_URL}/users/favorites/${encodeURIComponent(stationName)}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
        } else {
          // Add to favorites in database
          await fetch(`${API_URL}/users/favorites`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ station_name: stationName })
          });
        }
      } catch (error) {
        console.error("Error updating favorites in database:", error);
        // If updating database fails, revert the local state and localStorage
        setIsLiked(isLiked);
        localStorage.setItem("favorites", JSON.stringify(storedFavorites));
        
        if (onToggleFavorite) {
          onToggleFavorite(storedFavorites);
        }
        
        alert("Failed to update favorites. Please try again later.");
      }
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
      role="button"
      aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
      title={isLiked ? "Remove from favorites" : "Add to favorites"}
    >
      {isLiked ? "❤️" : "🤍"}
    </span>
  );
};

export default LikeButton;
