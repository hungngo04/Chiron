// src/components/ui/student/chat-with-docs/ChatWithDocs.tsx
"use client";

import React, { useState, useCallback } from "react";
import styles from "./ChatWithDocs.module.css";
import PDFViewer from "../../common/pdf-viewer/PDFViewer";
import ChatBox from "./student-chatbox/ChatBox";
import { ChatMessage, ToolResult, ChatResponse, PageBbox } from "./ChatTypes";
import { sendChatMessage } from "./ChatWithDocs.api";
import { parseToolResultsContent, extractPageBboxes } from "./ChatWithDocs.helpers";

const ChatWithDocs = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 2,
      role: "ai",
      name: "Chiron",
      time: "2:46 PM",
      text: "Hey there! I'm **Chiron**, your AI teaching assistant. Let me know your questions!",
    },
  ]);
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(1);
  const [jumpTrigger, setJumpTrigger] = useState<number>(0);
  // Using an array of PageBbox objects that match each source.
  const [pageBboxes, setPageBboxes] = useState<PageBbox[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSendMessage = useCallback(async (message: string) => {
    setErrorMessage(null);
    const newMessage: ChatMessage = {
      id: Date.now(),
      role: "student",
      name: "Chang Min Bark",
      time: new Date().toLocaleTimeString(),
      text: message,
    };
    setMessages((prev) => [...prev, newMessage]);

    try {
      const responseData: ChatResponse = await sendChatMessage(message);

      if (responseData.response) {
        const aiMessage: ChatMessage = {
          id: Date.now() + 1,
          role: "ai",
          name: "Chiron TA",
          time: new Date().toLocaleTimeString(),
          text: responseData.response,
        };
        setMessages((prev) => [...prev, aiMessage]);
      }

      if (
        responseData.tool_results &&
        Array.isArray(responseData.tool_results) &&
        responseData.tool_results.length > 0
      ) {
        const toolResultsArray: ToolResult[][] = responseData.tool_results;

        console.log("------ Tool Results Array 0 ------", responseData.tool_results);
        console.log("------ Tool Results Array ------", toolResultsArray);

        const firstToolResult = toolResultsArray[0];
        const pageBboxesPerToolResult: PageBbox[][] = firstToolResult.map((singleToolResult) => {
          return extractPageBboxes([singleToolResult]);
        });
        
        console.log("------ Source and Page Bboxes Match ------", pageBboxesPerToolResult);

        // Extract temproary page numbers for citation buttons: Take the first page number from each tool result
        const tempPageNumbers = pageBboxesPerToolResult.map((pageBboxes) => {
          return {
            page_number: pageBboxes[0].page_number,
            bbox: pageBboxes[0].bbox,
          } as PageBbox;
        });

        setPageBboxes(tempPageNumbers);      
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setErrorMessage("There was an error sending your message. Please try again later.");
    }
  }, []);

  const handleSourceClick = useCallback((sourceIndex: number) => {
    // Since sourceIndex is 1-based, subtract 1 for array index.
    const entry = pageBboxes[sourceIndex - 1];
    console.log("------ Entry for sourceIndex", sourceIndex, "------", entry);
    if (entry) {
      setPageJumpNumber(entry.page_number - 1);
      setJumpTrigger((prev) => prev + 1);
    } else {
      console.warn(`No page bbox found for source ${sourceIndex}`);
    }
  }, [pageBboxes]);

  return (
    <div className={styles.container}>
      {errorMessage && <div className={styles.error}>{errorMessage}</div>}
      <div className={styles.pdfViewer}>
        <PDFViewer
          fileUrl="/materials/CS204S25- Lecture 4 - OOPs continues --  Recursion to come.pdf"
          toolResultsContent={null}
          pageJumpNumber={pageJumpNumber}
          jumpTrigger={jumpTrigger}
          highlightAreas={[
            {
              pageIndex: 5,
              height: 89.52,
              width: 37.61,
              left: 59.6,
              top: 6.1,
            },
            {
              pageIndex: 6,
              top: 91.76,
              left: 53.84,
              width: 33.24,
              height: 2.35,
            },
          ]}
        />
      </div>
      <div className={styles.chatBox}>
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          onSourceClick={handleSourceClick}
        />
      </div>
    </div>
  );
};

export default ChatWithDocs;
