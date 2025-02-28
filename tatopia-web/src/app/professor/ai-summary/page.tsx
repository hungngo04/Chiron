"use client";

import React, { useState } from "react";
import AiSummary from "@/components/ui/professor/ai_summary/AiSummary";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import styles from "./page.module.css";

const ProfessorAISummary = () => {
  const [isSidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <div className={styles.container}>
      {/* Navigation Bar with sidebar toggle */}
      <NavigationBar
        isSidebarVisible={isSidebarVisible}
        toggleSidebar={toggleSidebar}
      />

      {/* Content Area with Sidebar Effect */}
      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1 className={styles.title}>AI Summary</h1>
        <p className={styles.note}>This is an experimental feature. Please be caution when using it. Thank you!</p>

        {/* AI Summary Component */}
        <div className={styles.aiSummaryContainer}>
          <AiSummary />
        </div>
      </div>
    </div>
  );
};

export default ProfessorAISummary;
