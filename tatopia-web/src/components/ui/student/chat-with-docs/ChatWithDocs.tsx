// src/components/ui/student/chat-with-docs/ChatWithDocs.tsx
"use client";

import React, { useState, useCallback } from "react";
import styles from "./ChatWithDocs.module.css";
import PDFViewer from "../../common/pdf-viewer/PDFViewer";
import ChatBox from "./student-chatbox/ChatBox";
import { ChatMessage, ToolResult, ChatResponse, PageBbox, Bbox } from "./ChatTypes";
import { sendChatMessage } from "./ChatWithDocs.api";
import { extractPageBboxes } from "./ChatWithDocs.helpers";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 2,
    role: "ai",
    name: "Chiron",
    time: "2:46 PM",
    text: "Hey there! I'm **Chiron**, your AI teaching assistant. Let me know your questions!",
  },
];

const ChatWithDocs = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(0);
  const [jumpTrigger, setJumpTrigger] = useState<number>(1);
  const [pageBboxes, setPageBboxes] = useState<PageBbox[][]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [highlightAreas, setHighlightAreas] = useState<
  { pageIndex: number; top: number; left: number; width: number; height: number }[]
>([]);
  const [pdfSize, setPdfSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 540,
  });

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
      let chat_thread_id = searchParams.get("chatId");
      if (chat_thread_id == null) {
        chat_thread_id = crypto.randomUUID();
        router.push(`?chatId=${chat_thread_id}`);
        setPageJumpNumber(0);
      }

      const responseData: ChatResponse = await sendChatMessage(message, chat_thread_id);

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
        const firstToolResult = toolResultsArray[0];
        const pageBboxesPerToolResult: PageBbox[][] = firstToolResult.map((singleToolResult) => {
          return extractPageBboxes([singleToolResult]);
        });
        
        // Extract temproary page numbers for citation buttons: Take the first page number from each tool result
        setPageBboxes(pageBboxesPerToolResult);      
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setErrorMessage("There was an error sending your message. Please try again later.");
    }
  }, []);

  const handleNewChat = () => {
    const newChatId = crypto.randomUUID();
    setMessages(INITIAL_MESSAGES);
    router.push(`?chatId=${newChatId}`);
    setPageJumpNumber(0);
  };

  const handleSourceClick = useCallback((sourceIndex: number) => {
    // Since sourceIndex is 1-based, subtract 1 for array index.
    const sourceBboxes = pageBboxes[sourceIndex - 1];
    const entry = sourceBboxes?.[0];

    const pdfWidth = pdfSize.width;
    const pdfHeight = pdfSize.height;

    const highlightAreasForSource = sourceBboxes 
      ? sourceBboxes.map((item) => {
        const converted = convertHighlightAreaToPercentage(item.bbox, pdfWidth, pdfHeight);
        return {...converted, pageIndex: item.page_number - 1};
      })
      : [];

    setHighlightAreas(highlightAreasForSource);
        
    if (entry) {
      setPageJumpNumber(entry.page_number - 1);
      setJumpTrigger((prev) => prev + 1);
    } else {
      console.warn(`No page bbox found for source ${sourceIndex}`);
    }
  }, [pageBboxes]);

  function convertHighlightAreaToPercentage(bbox: Bbox, pdfWidth: number, pdfHeight: number) {
    const bboxWidth = bbox.r - bbox.l;
    const bboxHeight = bbox.t - bbox.b;
  
    const top = ((pdfHeight - bbox.t) / pdfHeight) * 100;
    const left = (bbox.l / pdfWidth) * 100;
    const width = (bboxWidth / pdfWidth) * 100;
    const height = (bboxHeight / pdfHeight) * 100;
  
    return { top, left, width, height };
  }
  
  return (
    <div className={styles.container}>
      {errorMessage && <div className={styles.error}>{errorMessage}</div>}
      <div className={styles.pdfViewer}>
        <PDFViewer
          fileUrl="/materials/CS204S25- Lecture 4 - OOPs continues --  Recursion to come.pdf"
          toolResultsContent={null}
          pageJumpNumber={pageJumpNumber}
          jumpTrigger={jumpTrigger}
          highlightAreas={highlightAreas}
          onPageSizeChange={(size) => {
            setPdfSize(size);
          }}
        />
      </div>
      <div className={styles.chatBox}>
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          onSourceClick={handleSourceClick}
          onNewChat={handleNewChat}
        />
      </div>
    </div>
  );
};

export default ChatWithDocs;
