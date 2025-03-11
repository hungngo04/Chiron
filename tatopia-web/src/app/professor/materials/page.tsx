"use client";

import React, { useState } from "react";
import MaterialList from "@/components/ui/common/material-list/MaterialList";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import styles from "./page.module.css";

const ProfessorMaterials = () => {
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
        {/* <h1 className={styles.title}>Material List</h1>
        <p className={styles.note}>This is a list of materials for each class. Click to view them!</p> */}

        {/* AI Summary Component */}
        <div className={styles.materialsContainer}>
          <MaterialList />
        </div>
      </div>
    </div>
  );
};

export default ProfessorMaterials;
