import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./AuthRegister.module.css";

const AuthRegister: React.FC = () => {
  const router = useRouter();
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
  
    try {
      const response = await fetch("http://localhost:8000/auth/register_student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname,
          username,
          password,
          email,
          role: "student",
        }),
        credentials: "include",
      });
  
      if (response.ok) {
        console.log("Registration successful!");
        router.push("/login");
      } else {
        const errorData: { detail?: { msg: string }[] | string } = await response.json();
  
        // Extract error messages properly
        if (Array.isArray(errorData.detail)) {
          setError(errorData.detail.map((err) => err.msg).join(", "));
        } else {
          setError(typeof errorData.detail === "string" ? errorData.detail : "Registration failed.");
        }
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
        <h2>Register as Student</h2>

        {/* Registration Form */}
        <form onSubmit={handleRegister} className={styles.registerForm}>
          <div className={styles.inputGroup}>
            <label htmlFor="fullname">Full Name</label>
            <input
              id="fullname"
              type="text"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>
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
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <button type="submit" className={styles.authButton} disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className={styles.loginRedirect}>
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default AuthRegister;
