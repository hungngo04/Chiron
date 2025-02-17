"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import "./ChatBox.css"; // Ensure global styles are in `_app.tsx` or properly handled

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
  const lastMessageRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputMessage.trim() !== "") {
      setInputMessage("");
      await onSendMessage(inputMessage);
    }
  };

  return (
    <div className="chatBoxContainer" ref={chatBoxRef}>
      <div className="chatMessage">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`messageBubble ${
              message.role === "student" ? "studentBubble" : "aiBubble"
            }`}
            ref={index === messages.length - 1 ? lastMessageRef : null} // Attach ref to last message
          >
            <div className="chatProfile">
              <div className="avatar">
                <div className="avatar-img">
                  <Image
                    src={
                      message.role === "student"
                        ? "/icons/changmin.png"
                        : "/icons/chat-icon.png"
                    }
                    alt={`${message.role} icon`}
                    width={24}
                    height={24}
                    priority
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
            <div className="messageText"><ReactMarkdown>{message.text}</ReactMarkdown></div>
          </div>
        ))}
      </div>

      {/* Input Box */}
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
