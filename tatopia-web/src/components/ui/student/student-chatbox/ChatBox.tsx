"use client";

import React, { useState, useEffect, useRef } from "react";
import "./styles/student-chat-box.css"; // Import global CSS

import Image from "next/image";
import StudentIcon from "../../../lib/icons/changmin.png";
import AiIcon from "../../../lib/icons/chat-icon.png";

export interface ChatMessage {
  id: string | number;
  role: "student" | "ai";
  name: string;
  time: string;
  text: string;
}

interface ChatBoxProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onSendMessage }) => {
  const [inputMessage, setInputMessage] = useState("");
  const chatBoxRef = useRef<HTMLDivElement>(null);

  // Function to scroll to the bottom whenever messages change
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]); // Runs whenever messages change

  const handleSendMessage = async () => {
    if (inputMessage.trim() !== "") {
      await onSendMessage(inputMessage);
      setInputMessage("");
    }
  };

  return (
    <div className="chatBoxContainer" ref={chatBoxRef}>
      <div className="chatMessage">
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              "messageBubble " +
              (message.role === "student" ? "studentBubble" : "aiBubble")
            }
          >
            <div className="chatProfile">
              <div className="avatar">
                <div className="avatar-img">
                  <Image
                    src={message.role === "student" ? StudentIcon : AiIcon}
                    alt={`${message.role} icon`}
                    width={24}
                    height={24}
                  />
                </div>
              </div>
              <div className="name">
                <h5>{message.name}</h5>
              </div>
              <div className="time">
                <p>{message.time}</p>
              </div>
            </div>
            <div className="messageText">{message.text}</div>
          </div>
        ))}
      </div>

      {/* Input Box for Sending Messages */}
      <div className="chatInputContainer">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder="Let me know your question ⁉️"
          className="chatInput"
        />
        <button onClick={handleSendMessage} className="sendButton">
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
