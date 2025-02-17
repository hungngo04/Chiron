"use client";

import { useState } from "react";
import styles from "./page.module.css"; // Import module CSS
import ChatWithDocs from "@/components/ui/student/chat-with-docs/ChatWithDocs";
import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";

export default function StudentChat() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
  };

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
        <ChatWithDocs />
      </div>
    </div>
  );
}
