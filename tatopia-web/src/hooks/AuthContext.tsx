"use client";

import React, { createContext, useState, useEffect, useContext } from "react";

// TODO: WRAP main page.tsx with <AuthProvider>
// https://chatgpt.com/share/67bcf752-4b2c-8011-bb86-9fe89842f991
// Define types
interface AuthContextType {
  role: "professor" | "student" | null;
  username: string | null;
  userId: string | null; // Either prof_id or student_id
  setAuthUser: (
    role: "professor" | "student",
    username: string,
    userId: string
  ) => void;
  logoutUser: () => void;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider Component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [role, setRole] = useState<"professor" | "student" | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null); // Stores prof_id or student_id

  useEffect(() => {
    const storedRole = localStorage.getItem("role") as
      | "professor"
      | "student"
      | null;
    const storedUsername = localStorage.getItem("username");
    const storedUserId = localStorage.getItem("userId");

    if (storedRole && storedUsername && storedUserId) {
      // If data exists in localStorage, use it and avoid extra API calls
      setRole(storedRole);
      setUsername(storedUsername);
      setUserId(storedUserId);
    } else {
      // Fetch from API if localStorage is empty
      const fetchUserData = async () => {
        try {
          // Use the /auth/me endpoint to get current user info
          const meResponse = await fetch("/auth/me", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          });

          if (!meResponse.ok) {
            console.log("Not logged in or session expired");
            return;
          }
          
          const userData = await meResponse.json();
          
          if (userData && userData.username && userData.role) {
            // Get the user ID based on role
            let userIdResponse;
            if (userData.role === "professor") {
              userIdResponse = await fetch(`/mongo_db/professors/username/${userData.username}`);
            } else if (userData.role === "student") {
              userIdResponse = await fetch(`/mongo_db/students/username/${userData.username}`);
            }
            
            if (userIdResponse && userIdResponse.ok) {
              const userDetails = await userIdResponse.json();
              const userId = userData.role === "professor" ? userDetails.prof_id : userDetails.student_id;
              
              // Set the auth state
              setRole(userData.role);
              setUsername(userData.username);
              setUserId(userId);
              
              // Store in localStorage
              localStorage.setItem("role", userData.role);
              localStorage.setItem("username", userData.username);
              localStorage.setItem("userId", userId);
            }
          }
        } catch (error) {
          console.error("⚠️ Error fetching user data:", error);
        }
      };

      fetchUserData();
    }
  }, []);

  // Function to manually update user context (useful after login)
  const setAuthUser = (
    role: "professor" | "student",
    username: string,
    userId: string
  ) => {
    setRole(role);
    setUsername(username);
    setUserId(userId);
    localStorage.setItem("role", role);
    localStorage.setItem("username", username);
    localStorage.setItem("userId", userId);
  };

  // Logout function to clear the state
  const logoutUser = () => {
    setRole(null);
    setUsername(null);
    setUserId(null);
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
  };

  return (
    <AuthContext.Provider
      value={{ role, username, userId, setAuthUser, logoutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook to use the Auth Context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
