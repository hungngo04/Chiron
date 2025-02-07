/* eslint-disable */

"use client";

import ChatBox from "../ui/common/StudentChatBox/ChatBox";
import { useState } from "react";

export default function StudentChat() {
  const [messages, setMessages] = useState([
    {
      id: 2,
      role: "ai",
      name: "AI Assistant",
      time: "2:46 PM",
      text: "Hey there! I'm your AI teaching assistant. What's your question?",
    },
  ]);

  const handleSendMessage = async (message: string) => {
    const newMessage = {
      id: Date.now(),
      role: "student",
      name: "Chang Min Bark",
      time: new Date().toLocaleTimeString(),
      text: message,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    try {
      const response = await fetch("http://127.0.0.1:8001/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user123",
          thread_id: "02b78c47-a50b-4176-97bc-10722f7786d5",
          message: message,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const responseData = await response.json();
      console.log("Parsed response data:", responseData);

      const { response: aiResponse, agent_name, tool_results } = responseData;

      if (aiResponse) {
        const aiMessage = {
          id: Date.now() + 1,
          role: "ai",
          name: agent_name || "TATopia Assistant",
          time: new Date().toLocaleTimeString(),
          text: aiResponse,
          toolResults: tool_results,
        };
        
        setMessages((prevMessages) => [...prevMessages, aiMessage]);

        if (tool_results) {
          console.log(tool_results);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div>
      {/* TODO: Add ChatBox */}
      {/* <ChatBox messages={messages} onSendMessage={handleSendMessage} /> */}
    </div>
  );
}
