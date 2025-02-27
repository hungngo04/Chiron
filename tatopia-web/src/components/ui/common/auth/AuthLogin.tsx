import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./AuthLogin.module.css";

const AuthLogin: React.FC = () => {
  const router = useRouter();
  const [role, setRole] = useState<"student" | "professor" | "admin">("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (newRole: "student" | "professor" | "admin") => {
    setRole(newRole);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          password: password,
          role: role,
        }),
        credentials: "include",
      });

      if (response.ok) {
        console.log(`Login successful as ${role}`);
        router.push(`/${role}`);
      } else {
        setError("Invalid username or password.");
      }
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authBox}>
        <h2>Login</h2>

        {/* Role Selection */}
        <div className={styles.roleSelection}>
          <button
            className={`${styles.roleButton} ${
              role === "student" ? styles.activeRole : ""
            }`}
            onClick={() => handleRoleChange("student")}
          >
            Student
          </button>
          <button
            className={`${styles.roleButton} ${
              role === "professor" ? styles.activeRole : ""
            }`}
            onClick={() => handleRoleChange("professor")}
          >
            Professor
          </button>
          <button
            className={`${styles.roleButton} ${
              role === "admin" ? styles.activeRole : ""
            }`}
            onClick={() => handleRoleChange("admin")}
          >
            Admin
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className={styles.loginForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className={styles.errorMessage}>{error}</p>}

          <button
            type="submit"
            className={styles.authButton}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthLogin;
