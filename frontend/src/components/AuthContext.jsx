import React, { createContext, useState, useEffect, useContext } from 'react';
import { API_URL } from '../App.jsx';

// Create the authentication context
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is authenticated when the app loads
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          // Token might be expired or invalid
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Authentication check failed:', error);
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }

      localStorage.setItem('token', data.access_token);

      // Fetch user profile
      const userResponse = await fetch(`${API_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
      });

      if (userResponse.ok) {
        const userData = await userResponse.json();
        setUser(userData);

        // Apply user preferences
        if (userData.colorblind_type) {
          localStorage.setItem('colorTheme', userData.colorblind_type);
          document.body.className = '';
          document.body.classList.add(`color-theme-${userData.colorblind_type}`);
        }

        return userData;
      }
      
      return null;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    // Dispatch events to notify all components
    window.dispatchEvent(new Event('logout'));
    window.dispatchEvent(new Event('tokenChange'));
    setUser(null);
  };

  // Update user preferences
  const updateUserPreferences = async (preferences) => {
    const token = localStorage.getItem('token');
    if (!token || !user) return null;

    try {
      const response = await fetch(`${API_URL}/users/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update preferences');
      }

      const data = await response.json();

      // Update user state with new preferences
      setUser(prev => ({ ...prev, ...preferences }));

      // Apply updated preferences
      if (preferences.colorblind_type) {
        localStorage.setItem('colorTheme', preferences.colorblind_type);
        document.body.className = '';
        document.body.classList.add(`color-theme-${preferences.colorblind_type}`);
      }

      return data;
    } catch (error) {
      console.error('Update preferences error:', error);
      throw error;
    }
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    updateUserPreferences,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};