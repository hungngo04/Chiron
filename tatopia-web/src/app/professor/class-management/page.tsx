"use client";

import React, { useState } from 'react';
import ClassManagement from '@/components/ui/professor/class_management/ClassManagement';
import NavigationBar from '@/components/ui/professor/Navigation-bar/NavigationBar';
import styles from './page.module.css';

const ClassManagementPage: React.FC = () => {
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
        <h1 className={styles.title}>Class Management</h1>

        {/* Class Management Component */}
        <div className={styles.classManagementContainer}>
          <ClassManagement />
        </div>
      </div>
    </div>
  );
};

export default ClassManagementPage; 