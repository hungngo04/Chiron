"use client";

import React, { useState } from "react";
import ProfessorChat from "@/components/ui/professor/Professor-chat/ProfessorChat";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import styles from "./page.module.css";

const ProfessorChatbot = () => {
  const [isSidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <div className={styles.container}>
      {/* Navigation Bar with sidebar control */}
      <NavigationBar
        isSidebarVisible={isSidebarVisible}
        toggleSidebar={toggleSidebar}
      />

      {/* Chatbot Content with dynamic sidebar effect */}
      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1>AI Chatbot</h1>
        <p>Interact with the AI chatbot to get assistance.</p>
        <ProfessorChat />
      </div>
    </div>
  );
};

export default ProfessorChatbot;
