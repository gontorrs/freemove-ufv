import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { API_URL } from "../App.jsx";
import { useFontSize } from "./FontSizeContext.jsx";

const Login = () => {
  const { fontSize } = useFontSize();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Get return path from URL query params (if any)
  const query = new URLSearchParams(location.search);
  const returnTo = query.get('returnTo') || '/';

  // Check if user is already logged in when component loads
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // If already logged in, redirect to home
      navigate(returnTo);
    }
  }, [navigate, returnTo]);

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed. Please check your credentials.");
      }

      // Store the token in local storage
      localStorage.setItem("token", data.access_token);
      
      // Store any other user info if needed
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }
      
      console.log("Login successful! Redirecting to home...");
      
      // Force a small delay to ensure token is saved before redirect
      setTimeout(() => {
        // Get the redirect path from location state or default to home
        const from = location.state?.from?.pathname || "/";
        navigate(from, { replace: true });
      }, 100);
      
    } catch (err) {
      console.error("Login error:", err);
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
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Hero Section */}
      <div
        style={{
          background: "linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)",
          padding: "3rem 1rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          color: "#fff",
        }}
      >
        <h1
          style={{
            fontSize: `${fontSize + 16}px`,
            fontWeight: "bold",
            marginBottom: "1rem",
            color: "#000",
          }}
        >
          Welcome to FreeMove
        </h1>
        <p
          style={{
            fontSize: `${fontSize + 4}px`,
            maxWidth: "800px",
            marginBottom: "2rem",
            lineHeight: "1.5",
            color: "#000",
          }}
        >
          Your personalized accessibility-focused navigation companion for Madrid's public transportation
        </p>
        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <button
            onClick={() => document.getElementById("login-section").scrollIntoView({ behavior: "smooth" })}
            style={{
              padding: "0.75rem 1.5rem",
              fontSize: `${fontSize}px`,
              backgroundColor: "#fff",
              color: "#000",
              border: "none",
              borderRadius: "0.375rem",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            Login Now
          </button>
          <Link
            to="/register"
            style={{
              padding: "0.75rem 1.5rem",
              fontSize: `${fontSize}px`,
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              color: "#000",
              border: "2px solid #fff",
              borderRadius: "0.375rem",
              fontWeight: "600",
              textDecoration: "none",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            Create Account
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div
        style={{
          padding: "4rem 1rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          backgroundColor: "var(--bg-color)",
        }}
      >
        <h2
          style={{
            fontSize: `${fontSize + 8}px`,
            fontWeight: "bold",
            marginBottom: "3rem",
            textAlign: "center",
          }}
        >
          Making Public Transport Accessible for Everyone
        </h2>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "2rem",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {/* Feature 1 */}
          <div
            style={{
              flex: "1 1 300px",
              backgroundColor: "var(--card-bg)",
              borderRadius: "0.75rem",
              padding: "1.5rem",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "var(--primary-color)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1rem",
                color: "#fff",
                fontSize: "24px",
              }}
            >
              🌈
            </div>
            <h3
              style={{
                fontSize: `${fontSize + 4}px`,
                fontWeight: "600",
                marginBottom: "0.75rem",
              }}
            >
              Colorblind-Friendly Design
            </h3>
            <p style={{ fontSize: `${fontSize}px` }}>
              Customizable interface that adapts to different types of color vision deficiencies
            </p>
          </div>

          {/* Feature 2 */}
          <div
            style={{
              flex: "1 1 300px",
              backgroundColor: "var(--card-bg)",
              borderRadius: "0.75rem",
              padding: "1.5rem",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "var(--primary-color)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1rem",
                color: "#fff",
                fontSize: "24px",
              }}
            >
              🚇
            </div>
            <h3
              style={{
                fontSize: `${fontSize + 4}px`,
                fontWeight: "600",
                marginBottom: "0.75rem",
              }}
            >
              Accessible Route Planning
            </h3>
            <p style={{ fontSize: `${fontSize}px` }}>
              Find the most accessible routes through Madrid's public transportation network
            </p>
          </div>

          {/* Feature 3 */}
          <div
            style={{
              flex: "1 1 300px",
              backgroundColor: "var(--card-bg)",
              borderRadius: "0.75rem",
              padding: "1.5rem",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "var(--primary-color)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1rem",
                color: "#fff",
                fontSize: "24px",
              }}
            >
              🔔
            </div>
            <h3
              style={{
                fontSize: `${fontSize + 4}px`,
                fontWeight: "600",
                marginBottom: "0.75rem",
              }}
            >
              Real-Time Alerts
            </h3>
            <p style={{ fontSize: `${fontSize}px` }}>
              Stay informed about accessibility issues, service disruptions, and station updates
            </p>
          </div>
        </div>
      </div>

      {/* Login Section */}
      <div
        id="login-section"
        style={{
          padding: "4rem 1rem",
          backgroundColor: "var(--bg-alt-color)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            maxWidth: "400px",
            width: "100%",
            padding: "2rem",
            borderRadius: "0.75rem",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            backgroundColor: "var(--card-bg)",
          }}
        >
          <h2
            style={{
              fontSize: `${fontSize + 8}px`,
              fontWeight: "bold",
              textAlign: "center",
              marginBottom: "1.5rem",
            }}
          >
            <span role="img" aria-label="login">
              🔐
            </span>{" "}
            Log In to Your Account
          </h2>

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
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "0.375rem",
                  border: "1px solid #CCC",
                  fontSize: `${fontSize}px`,
                  backgroundColor: "var(--input-bg)",
                  color: "var(--text-color)",
                }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                htmlFor="password"
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontSize: `${fontSize}px`,
                }}
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "0.375rem",
                  border: "1px solid #CCC",
                  fontSize: `${fontSize}px`,
                  backgroundColor: "var(--input-bg)",
                  color: "var(--text-color)",
                }}
              />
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
                transition: "all 0.2s ease",
              }}
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: "1.5rem",
              fontSize: `${fontSize}px`,
            }}
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              style={{
                color: "var(--accent-color)",
                textDecoration: "underline",
              }}
            >
              Register here
            </Link>
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer
        style={{
          backgroundColor: "var(--footer-bg)",
          color: "var(--footer-text)",
          padding: "2rem 1rem",
          textAlign: "center",
        }}
      >
        <p style={{ fontSize: `${fontSize - 2}px` }}>
          © {new Date().getFullYear()} FreeMove App • Made for accessibility
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          <Link
            to="/about"
            style={{
              color: "var(--footer-link)",
              fontSize: `${fontSize - 2}px`,
            }}
          >
            About
          </Link>
          <Link
            to="/privacy"
            style={{
              color: "var(--footer-link)",
              fontSize: `${fontSize - 2}px`,
            }}
          >
            Privacy
          </Link>
          <Link
            to="/contact"
            style={{
              color: "var(--footer-link)",
              fontSize: `${fontSize - 2}px`,
            }}
          >
            Contact
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Login;