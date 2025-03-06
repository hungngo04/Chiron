"use client";

import React, { useState } from "react";

import { apiUrl } from "@/app/RootLayout";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import styles from "./page.module.css";

const ProfessorSettings = () => {
  const [isSidebarVisible, setSidebarVisible] = useState(true);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/auth/change_password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.detail || "Error changing password.");
      } else {
        setMessage("Password changed successfully!");
        // Clear form fields
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
    //   setError("An error occurred while changing password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <NavigationBar
        isSidebarVisible={isSidebarVisible}
        toggleSidebar={toggleSidebar}
      />

      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1 className={styles.title}>Settings</h1>
        <div className={styles.formContainer}>
          <h2>Change Password</h2>
          {error && <p className={styles.error}>{error}</p>}
          {message && <p className={styles.success}>{message}</p>}
          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="oldPassword">Current Password</label>
              <input
                type="password"
                id="oldPassword"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfessorSettings;
