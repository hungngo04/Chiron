"use client";

import React, { useState, useEffect } from "react";
import NavigationBar from "@/components/ui/student/Navigation-bar/NavigationBar";
import ChatCard from "@/components/ui/common/ChatCard";
import styles from "./page.module.css";
import { useRouter } from "next/navigation";

// Chat Interface based on the backend model
interface Chat {
  thread_id: string;
  student_id: string;
  date_created: string;
  class_id: string;
  has_messages: boolean;
  messages: ChatMessage[];
}

// Define ChatMessage structure
interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

const StudentConversations = () => {
  const [isSidebarVisible, setSidebarVisible] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  // Fetch student chats from the backend
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await fetch(
          "http://localhost:8000/chiron_db/chats_all",
          {
            method: "GET",
            credentials: "include", // Include cookies for authentication
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch chats");
        }

        const data: Chat[] = await response.json(); // Typecast response to Chat[]
        setChats(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  const handleChatClick = (threadId: string) => {
    router.push(`/student/chat?chatId=${threadId}`);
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
        <h1 className={styles.title}>Your Chats</h1>

        {/* Loading and Error Handling */}
        {loading ? (
          <p>Loading chats...</p>
        ) : error ? (
          <p className={styles.error}>{error}</p>
        ) : (
          <div className={styles.courseSection}>
            <div className={styles.courseList}>
              {chats.length > 0 ? (
                chats.map((chat, index) => (
                  <ChatCard
                    key={index}
                    chatId={chat.thread_id} // Use thread_id as chatId
                    chatName={chat.class_id} // Assuming class_id is used to identify the chat topic
                    threadId={chat.thread_id} // Use thread_id for thread reference
                    onClick={handleChatClick}
                  />
                ))
              ) : (
                <p>No chats found</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentConversations;
