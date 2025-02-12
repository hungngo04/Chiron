"use client";

import { useState } from "react";
import styles from "./page.module.css"; // Import module CSS
import PDFViewer from "../../../components/ui/common/pdf-viewer/PDFViewer";
import ChatBox, {
  ChatMessage,
} from "../../../components/ui/student/student-chatbox/ChatBox";

export default function StudentChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 2,
      role: "ai",
      name: "AI Assistant",
      time: "2:46 PM",
      text: "Hey there! I'm your AI teaching assistant. What's your question?",
    },
  ]);

  const [toolResultsContent, setToolResultsContent] = useState<string[] | null>(
    null
  );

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
          thread_id: "02b78c47-a50b-4176-97bc-10722f7786d5",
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
        console.log("original", responseData.tool_results[0].content);
        const toolContent = parseToolResultsContent(
          responseData.tool_results[0].content
        );
        console.log(toolContent);
        setToolResultsContent(toolContent);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const parseToolResultsContent = (content: string): string[] => {
    try {
      console.log("Raw content received:", content);

      const parsedArray = JSON.parse(content);

      if (Array.isArray(parsedArray)) {
        return parsedArray
          .flatMap((entry) => {
            try {
              const parsedEntry = JSON.parse(entry);
              return parsedEntry.split("\n").map((line: string) => line.trim());
            } catch {
              return entry.split("\n").map((line: string) => line.trim());
            }
          })
          .filter((line) => line.length > 0);
      } else {
        console.warn("Parsed content is not an array:", parsedArray);
        return [];
      }
    } catch (error) {
      console.error("Error parsing toolResultsContent:", error);
      return [];
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.pdfViewer}>
        <PDFViewer
          fileUrl="/materials/3-ProofTechniques.pdf"
          toolResultsContent={toolResultsContent}
        />
      </div>
      <div className={styles.chatBox}>
        <ChatBox messages={messages} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
}
