import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";

const Register = () => {
  const { fontSize } = useFontSize();
  const navigate = useNavigate();
  
  // Form state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    colorblind_type: "default",
    font_size: fontSize,
    transportation_mode: "metro",
  });
  
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle registration form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      // Remove confirmPassword from data sent to API
      const { confirmPassword, ...registrationData } = formData;
      
      const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed. Please try again.");
      }

      // Store the token in local storage
      localStorage.setItem("token", data.access_token);
      
      // Apply selected theme
      localStorage.setItem("colorTheme", formData.colorblind_type);
      document.body.className = "";
      document.body.classList.add(`color-theme-${formData.colorblind_type}`);
      
      // Navigate to home page after successful registration
      navigate("/");
      
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "var(--bg-color)",
        color: "var(--text-color)",
        minHeight: "100vh",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: "500px",
          width: "100%",
          padding: "2rem",
          borderRadius: "0.75rem",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
          backgroundColor: "var(--card-bg)",
        }}
      >
        <h1 
          style={{ 
            fontSize: `${fontSize + 8}px`, 
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "1.5rem" 
          }}
        >
          <span role="img" aria-label="register">📝</span> Create Account
        </h1>

        {error && (
          <div
            style={{
              backgroundColor: "#FFF3F3",
              color: "#D32F2F",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              marginBottom: "1rem",
              fontSize: `${fontSize}px`,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="email"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: `${fontSize}px`,
              }}
            >
              Email Address*
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #CCC",
                fontSize: `${fontSize}px`,
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="password"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: `${fontSize}px`,
              }}
            >
              Password*
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #CCC",
                fontSize: `${fontSize}px`,
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="confirmPassword"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: `${fontSize}px`,
              }}
            >
              Confirm Password*
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #CCC",
                fontSize: `${fontSize}px`,
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="colorblind_type"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: `${fontSize}px`,
              }}
            >
              Color Theme
            </label>
            <select
              id="colorblind_type"
              name="colorblind_type"
              value={formData.colorblind_type}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #CCC",
                fontSize: `${fontSize}px`,
              }}
            >
              <option value="default">Default</option>
              <option value="high-contrast">High Contrast</option>
              <option value="protanopia">Protanopia</option>
              <option value="deuteranopia">Deuteranopia</option>
              <option value="tritanopia">Tritanopia</option>
            </select>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="transportation_mode"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: `${fontSize}px`,
              }}
            >
              Preferred Transportation
            </label>
            <select
              id="transportation_mode"
              name="transportation_mode"
              value={formData.transportation_mode}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "0.375rem",
                border: "1px solid #CCC",
                fontSize: `${fontSize}px`,
              }}
            >
              <option value="metro">Metro</option>
              <option value="bus">Bus</option>
              <option value="all">All</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "0.375rem",
              border: "none",
              backgroundColor: "var(--button-bg)",
              color: "var(--button-text)",
              fontSize: `${fontSize}px`,
              fontWeight: "500",
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? "0.7" : "1",
            }}
          >
            {isLoading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "1.5rem",
            fontSize: `${fontSize}px`,
          }}
        >
          Already have an account?{" "}
          <Link
            to="/login"
            style={{
              color: "var(--accent-color)",
              textDecoration: "underline",
            }}
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;