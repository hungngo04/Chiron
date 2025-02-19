"use client";

import { useState } from "react";
import styles from "./ChatWithDocs.module.css"; // Import module CSS
import PDFViewer from "../../common/pdf-viewer/PDFViewer";
import ChatBox, { ChatMessage } from "./student-chatbox/ChatBox";

const ChatWithDocs = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 2,
      role: "ai",
      name: "Chiron",
      time: "2:46 PM",
      text: "Hey there! I'm Chiron, your AI teaching assistant. What's your question?",
    },
  ]);

  const [toolResultsContent, setToolResultsContent] = useState<string[] | null>(
    null
  );
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(1);

  const handleSendMessage = async (message: string) => {
    const newMessage: ChatMessage = {
      id: Date.now(),
      role: "student",
      name: "Chang Min Bark",
      time: new Date().toLocaleTimeString(),
      text: message,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user123",
          thread_id:
            "02b78c132452112124d7-a52dfaaadfdsfdf0b-4123sss2dd3276-97cccc12121ddddaaa2bc-10722f7786d5",
          message: message,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const responseData = await response.json();
      console.log("Parsed response data:", responseData);

      const { response: aiResponse, agent_name } = responseData;

      if (aiResponse) {
        const aiMessage: ChatMessage = {
          id: Date.now() + 1,
          role: "ai",
          name: agent_name || "TATopia Assistant",
          time: new Date().toLocaleTimeString(),
          text: aiResponse,
        };
        setMessages((prevMessages) => [...prevMessages, aiMessage]);
      }

      if (responseData.tool_results && responseData.tool_results.length > 0) {
        console.log("original", responseData.tool_results[0]);
        const toolContent = parseToolResultsContent(
          responseData.tool_results[0]
        );
        console.log(toolContent);
        setToolResultsContent(toolContent);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const parseToolResultsContent = (content: string): string[] => {
    console.log("Raw content received:", content);

    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed.flatMap((entry) => {
          let text: string;
          try {
            text = JSON.parse(entry);
          } catch {
            text = entry;
          }
          return text.split("\n").map((line) => line.trim()).filter((line) => line);
        });
      }
    } catch {
      // If JSON parsing fails, treat the content as a plain string.
    }

    return content.split("\n").map((line) => line.trim()).filter((line) => line);
  };

  return (
    <div className={styles.container}>
      {/* <div className={styles.controls}>
        <button onClick={() => setPageJumpNumber(3)}>
          Jump to Page 3
        </button>
      </div>

      <div className={styles.controls}>
        <button onClick={() => setPageJumpNumber(5)}>
          Jump to Page 5
        </button>
      </div> */}

      <div className={styles.pdfViewer}>
        <PDFViewer
          fileUrl="/materials/CS204S25- Lecture 4 - OOPs continues --  Recursion to come.pdf"
          toolResultsContent={toolResultsContent}
          pageJumpNumber={pageJumpNumber}
        />
      </div>
      <div className={styles.chatBox}>
        {/* Pass the setPageJumpNumber function as onSourceClick */}
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          onSourceClick={setPageJumpNumber}
        />
      </div>
    </div>
  );
};

export default ChatWithDocs;
