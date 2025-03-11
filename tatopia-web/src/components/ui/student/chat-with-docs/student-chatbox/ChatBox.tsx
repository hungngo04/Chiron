"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import PuffLoader from "react-spinners/PuffLoader";
import "./ChatBox.css";
import { ChatMessage, ClassType } from "../ChatTypes";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/xcode.css";
import 'katex/dist/katex.min.css';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { ChevronDown } from 'lucide-react';

import { apiUrl } from "@/app/RootLayout";

interface ChatBoxProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, selectedClass: string, topK: number, isInternetSearch: boolean) => void;
  onSourceClick: (sourceIndex: number, messageId: number) => void;
  onNewChat: () => void;
  threadId: string | null;
}

interface ParagraphRendererProps {
  children: React.ReactNode;
  onSourceClick: (source: number, messageId: number) => void;
  messageId: number;
}

interface CodeProps extends React.HTMLAttributes<HTMLElement> {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const ParagraphRenderer: React.FC<ParagraphRendererProps> = ({
  children,
  onSourceClick,
  messageId,
}) => {
  const processedNodes: React.ReactNode[] = [];

  React.Children.forEach(children, (child) => {
    if (typeof child === "string") {
      // Process the string to replace [Source ...] patterns.
      const regex = /\[(S(?:ource)?s?\.?\s*)(\d+(?:\s*,\s*\d+)*(?:\s*-\s*\d+)?)\]|\((S(?:ource)?s?\.?\s*)(\d+(?:\s*,\s*\d+)*(?:\s*-\s*\d+)?)\)/gi;
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(child)) !== null) {
        if (match.index > lastIndex) {
          processedNodes.push(child.substring(lastIndex, match.index));
        }

        // Get captured sources from either bracket or parenthesis group
        // const sourceGroup = match[1] || match[3];
        const sourceText = match[2] || match[4];

        const sources = sourceText
          .split(",")
          .map((s) => s.trim())
          .map((s) => {
            // Handle range format like "1-3"
            if (s.includes("-")) {
              return Number(s.split("-")[0].trim());
            }
            return Number(s);
          });

        sources.forEach((source, idx) => {
          if (match) {
            processedNodes.push(
              <button
                key={`source-${match.index}-${idx}`}
                onClick={() => onSourceClick(source, messageId)}
                className="source-button"
              >
                {source}
              </button>
            );
          }
        });

        lastIndex = regex.lastIndex;
      } if (lastIndex < child.length) {
        processedNodes.push(child.substring(lastIndex));
      }
    } else {
      processedNodes.push(child);
    }
  });

  return <>{processedNodes}</>;
};

const ChatBox: React.FC<ChatBoxProps> = ({
  messages,
  onSendMessage,
  onSourceClick,
  onNewChat,
  threadId
}) => {
  const [selectedClass, setSelectedClass] = useState<string>(""); // Default class
  const [classes, setClasses] = useState<ClassType[]>([]);
  const [loadingClasses, setLoadingClasses] = useState<boolean>(true);
  const [inputMessage, setInputMessage] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);
  const isClassSelectionDisabled = messages.length > 1;

  // Input tool state
  const [isSearchEnabled, setIsSearchEnabled] = useState<boolean>(false);
  const [topK, setTopK] = useState<number>(5);
  const [isTopKDropdownOpen, setIsTopKDropdownOpen] = useState<boolean>(false);
  const topKOptions = [5, 10, 15, 20, 25];

  const toggleSearch = () => {
    setIsSearchEnabled(!isSearchEnabled);
  };

  // Update top K value
  const handleTopKChange = (value: number) => {
    setTopK(value);
    setIsTopKDropdownOpen(false);
  };

  useEffect(() => {
    // Bypass linter to keep internetSearch for future use
    if (false) {
      toggleSearch();
    }
    const fetchClasses = async () => {
      try {
        // 🔹 Step 1: Get the student's username
        const userResponse = await fetch(`${apiUrl}/auth/me`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!userResponse.ok) {
          throw new Error("Failed to fetch user details.");
        }

        const userData = await userResponse.json();
        const studentUsername = userData.username;

        // Step 2: Get the student's enrolled classes
        const classResponse = await fetch(
          `${apiUrl}/mongo_db/compound/class_list/student/${studentUsername}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!classResponse.ok) {
          throw new Error("Failed to fetch student classes.");
        }

        const classData: ClassType[] = await classResponse.json();
        setClasses(classData);

        // Step 3: Get the selected class based on thread_id
        if (threadId) {
          const selectedClassResponse = await fetch(
            `${apiUrl}/mongo_db/chats/${threadId}/class_id`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
            }
          );

          if (selectedClassResponse.ok) {
            const selectedClassData = await selectedClassResponse.json();
            const selectedClassId = selectedClassData.class_id;
            if (selectedClassId) {
              setSelectedClass(selectedClassId);
              return;
            }
          } else {
          }
        }

        if (classData.length > 0) {
          setSelectedClass(classData[0].class_id);
        }
      } catch {
        // console.error("Error fetching classes:", err);
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, [threadId]);

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputMessage.trim() !== "") {
      setInputMessage("");
      setIsWaiting(true);
      try {
        await onSendMessage(inputMessage, selectedClass, topK, isSearchEnabled);
      } catch {
        // console.error("Error sending message:", error);
      }
      setIsWaiting(false);
    }
  };

  const handleNewChat = () => {
    onNewChat();
  };

  return (
    <div className="chatBoxContainer" ref={chatBoxRef}>
      <div className="chatBoxBtn">
        <div className="btnGroup">
          <button className="newChatBtn" onClick={handleNewChat}>
            New Chat
          </button>
          {!loadingClasses && (
            <select
              className="classDropdown"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              disabled={isClassSelectionDisabled}
            >
              {classes.length === 0 ? (
                <option disabled>No classes available</option>
              ) : (
                classes.map((c) => (
                  <option key={c.class_id} value={c.class_id}>
                    {c.class_name}
                  </option>
                ))
              )}
            </select>
          )}
        </div>
        <div className="divider"></div>
      </div>

      <div className="chatMessage">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`messageBubble ${message.role === "student" ? "studentBubble" : "aiBubble"
              }`}
            ref={index === messages.length - 1 ? lastMessageRef : null}
          >
            {
              message.role == "ai" && (
                <div className="chatProfile">
                  <div className="avatar">
                    <div className="avatar-img">
                      <Image
                        src={"/icons/chat-icon.png"}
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
              )}
            <div className="messageText"
              style={{
                marginLeft: message.role == "student" ? 0 : "2.5rem"
              }}
            >
              <ReactMarkdown
                className="markdown"
                rehypePlugins={[rehypeHighlight, rehypeKatex]}
                remarkPlugins={[remarkMath]}
                components={{
                  p: ({ children, ...props }) => (
                    <ParagraphRenderer
                      {...props}
                      onSourceClick={onSourceClick}
                      messageId={message.id}
                    >
                      {children}
                    </ParagraphRenderer>
                  ),
                  li: (props) => (
                    <li {...props}>
                      <ParagraphRenderer
                        onSourceClick={onSourceClick}
                        messageId={message.id}
                      >
                        {props.children}
                      </ParagraphRenderer>
                    </li>
                  ),
                  code({ inline, className, children, ...props }: CodeProps) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <pre className="hljs">
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                    ) : (
                      <code className="hljs" {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>
          </div>
        ))}
      </div>

      <div className="chatInputContainer">
        <div className="toolbar">
          {/* Internet Search Button */}
          {/* <button
            onClick={toggleSearch}
            className={`toolbarButton ${isSearchEnabled ? 'active' : ''}`}
            title="Enable Internet Search"
            disabled={true}
          >
            <Globe size={10} />
            <span>Internet Search</span>
          </button> */}

          {/* Top K Results Button with Dropdown */}
          <div className="dropdownContainer">
            <button
              onClick={() => setIsTopKDropdownOpen(!isTopKDropdownOpen)}
              className="toolbarButton"
              title="Set number of results"
            >
              <span>{topK} References</span>
              <ChevronDown size={10} />
            </button>

            {/* Dropdown menu for top K selection */}
            {isTopKDropdownOpen && (
              <div className="dropdownMenu">
                {topKOptions.map((option) => (
                  <div
                    key={option}
                    className={`dropdownItem ${topK === option ? 'selected' : ''}`}
                    onClick={() => handleTopKChange(option)}
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="input-region">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={isWaiting ? "" : "Ask Chiron your burning question! ✨"}
            className="chatInput"
            disabled={isWaiting}
            ref={(textareaRef) => {
              if (textareaRef) {
                // Auto-resize on initial render
                textareaRef.style.height = 'auto';
                textareaRef.style.height = textareaRef.scrollHeight + 'px';
              }
            }}
          />
          <button
            onClick={handleSendMessage}
            className="sendButton"
            disabled={isWaiting}
          >
            {isWaiting ? <PuffLoader color="#ffffff" size={20} /> : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
