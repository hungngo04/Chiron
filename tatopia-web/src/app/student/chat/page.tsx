"use client";

import { useState } from "react";
import styles from "./page.module.css"; // Import module CSS
import ChatWithDocs from "@/components/ui/student/chat-with-docs/ChatWithDocs";
import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";

export default function StudentChat() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
  }

  return (
    <div className={styles.container}>
      <div className={styles.navigationBar}>
        <NavigationBar isSidebarVisible={isSidebarVisible} toggleSidebar={toggleSidebar} />
      </div>
      <div className={styles.chatWithDocs}>
        <ChatWithDocs />
      </div>
    </div>
  );
}
