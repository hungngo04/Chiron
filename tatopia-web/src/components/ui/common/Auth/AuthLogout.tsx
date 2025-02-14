import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AuthLogin.css"; // Reusing the same CSS styling

const AuthLogout: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook for redirecting the user

  const handleLogout = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/logout", {
        method: "POST",
        credentials: "include", // Ensures the HTTP-only cookie is sent
      });

      if (response.ok) {
        navigate("/login"); // Redirect to login after logout
      } else {
        setError("Failed to log out. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Logout</h2>
        {error && <p className="error-message">{error}</p>}
        <button
          className="auth-button"
          onClick={handleLogout}
          disabled={loading}
        >
          {loading ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );
};

export default AuthLogout;
