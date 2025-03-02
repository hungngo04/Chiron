  "use client";

  import React, { useState } from "react";
  import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";
  import styles from "./page.module.css";

  const StudentHome = () => {
    const [isSidebarVisible, setSidebarVisible] = useState(true);

    const toggleSidebar = () => {
      setSidebarVisible(!isSidebarVisible);
    };

    return (
      <div className={styles.container}>
        {/* Pass sidebar state and toggle function to NavigationBar */}
        <NavigationBar
          isSidebarVisible={isSidebarVisible}
          toggleSidebar={toggleSidebar}
        />

        {/* Content dynamically resizes based on sidebar state */}
        <div
          className={`${styles.content} ${
            isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
          }`}
        >
          <h1>Welcome to Student Home</h1>
          <p>Select a section from the navigation bar to continue.</p>
        </div>
      </div>
    );
  };

  export default StudentHome;
