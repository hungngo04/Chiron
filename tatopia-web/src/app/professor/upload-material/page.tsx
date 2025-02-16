"use client";

import React, { useState } from "react";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import UploadMaterial from "@/components/ui/professor/Upload-material/UploadMaterial";
import styles from "./page.module.css";

const ProfessorUploadMaterial = () => {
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

      {/* Content dynamically resizes based on sidebar visibility */}
      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1 className={styles.title}>Upload Course Materials</h1>
        <p className={styles.description}>
          Upload new files for your class. Supported formats: PDF, DOCX, MP4,
          PPTX.
        </p>

        <UploadMaterial />
      </div>
    </div>
  );
};

export default ProfessorUploadMaterial;
