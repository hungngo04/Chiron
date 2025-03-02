"use client";

import { useState, useEffect, Suspense } from "react";
import styles from "./page.module.css"; // Import module CSS
import ChatWithDocs from "@/components/ui/student/chat-with-docs/ChatWithDocs";
import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";

export default function StudentChat() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarVisible((prev) => !prev);
  };

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 1280) {
        // Hide sidebar automatically below 1280px
        setIsSidebarVisible(false);
      } else {
        // Show sidebar automatically at or above 1280px
        setIsSidebarVisible(true);
      }
    }

    // Run once on component mount
    handleResize();

    // Listen for further resizing
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className={styles.container}>
      {/* Sidebar Navigation */}
      <NavigationBar
        isSidebarVisible={isSidebarVisible}
        toggleSidebar={toggleSidebar}
      />

      {/* Chat content dynamically resizes based on sidebar visibility */}
      <div
        className={`${styles.chatWithDocs} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <Suspense fallback={<div>Loading chat...</div>}>
          <ChatWithDocs />
        </Suspense>
      </div>
    </div>
  );
}
