"use client";

import React, { useState } from "react";
import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";
import ChatCard from "@/components/ui/common/ChatCard";
import styles from "./page.module.css";

const courses = [
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },
  {
    chatId: "Computer Science 101",
    chatName: "Dr. Smith",
    threadId: "Mon & Wed",
  },

];

const StudentConversations = () => {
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

      {/* Dashboard Content with Sidebar Effect */}
      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1 className={styles.title}>Your chats</h1>

        {/* Course Cards Section */}
        <div className={styles.courseSection}>
          <div className={styles.courseList}>
            {courses.map((course, index) => (
              <ChatCard key={index} {...course} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentConversations;
