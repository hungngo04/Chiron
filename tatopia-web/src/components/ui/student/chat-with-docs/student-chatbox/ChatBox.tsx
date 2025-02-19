"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import "./ChatBox.css"; // Ensure global styles are imported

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
  onSourceClick: (source: number) => void; // New callback prop!
}

// --- Custom Paragraph Renderer ---
interface ParagraphRendererProps {
  children: React.ReactNode;
  onSourceClick: (source: number) => void;
}

const ParagraphRenderer: React.FC<ParagraphRendererProps> = ({
  children,
  onSourceClick,
}) => {
  // Join all child strings (this assumes that the paragraph is mostly plain text)
  const text = React.Children.toArray(children)
    .map((child) => (typeof child === "string" ? child : ""))
    .join("");

  // Regex to match "[Source 1]" or "[Source 1, 2]"
  const regex = /\[Source\s+(\d+(?:,\s*\d+)*)\]/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    // Add the text before the match.
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    // Extract and convert the source numbers.
    const sources = match[1]
      .split(",")
      .map((s) => s.trim())
      .map((s) => Number(s)); // Convert each to a number

    sources.forEach((source, idx) => {
      parts.push(
        <button
          key={`source-${match.index}-${idx}`}
          onClick={() => onSourceClick(source)}
          className="source-button"
        >
          [Source {source}]
        </button>
      );
    });
    lastIndex = regex.lastIndex;
  }
  // Append any remaining text.
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <p>{parts}</p>;
};

const ChatBox: React.FC<ChatBoxProps> = ({
  messages,
  onSendMessage,
  onSourceClick,
}) => {
  const [inputMessage, setInputMessage] = useState("");
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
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
            ref={index === messages.length - 1 ? lastMessageRef : null}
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
            <div className="messageText">
              <ReactMarkdown
                components={{
                  // Wrap the paragraph renderer so we can pass the onSourceClick prop.
                  p: (props) => (
                    <ParagraphRenderer {...props} onSourceClick={onSourceClick} />
                  ),
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>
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
