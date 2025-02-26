"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./ChatWithDocs.module.css";
import PDFViewer from "../../common/pdf-viewer/PDFViewer";
import ChatBox from "./student-chatbox/ChatBox";
import {
  BackendChatMessage,
  ChatMessage,
  ChatResponse,
  PageBbox,
  Bbox,
  ToolResult,
} from "./ChatTypes";
import {
  sendChatMessage,
  fetchChat,
  createChat,
  appendMessageToChat,
} from "./ChatWithDocs.api";
import { extractPageBboxes } from "./ChatWithDocs.helpers";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 2,
    role: "ai",
    name: "Chiron",
    time: "2:46 PM",
    text: "Hey there! I'm **Chiron**, your AI teaching assistant. Let me know your questions!",
  },
];

const ChatWithDocs: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [chatThreadId, setChatThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(0);
  const [jumpTrigger, setJumpTrigger] = useState<number>(1);
  const [pageBboxes, setPageBboxes] = useState<PageBbox[][]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [highlightAreas, setHighlightAreas] = useState<
    Array<{
      pageIndex: number;
      top: number;
      left: number;
      width: number;
      height: number;
    }>
  >([]);
  const [pdfSize, setPdfSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 540,
  });
  // Flag indicating whether this chat has not been persisted to the backend.
  const [isNewChat, setIsNewChat] = useState<boolean>(false);

  /**
   * On mount, extract chatThreadId from the URL (if available) and initialize isNewChat.
   * The isNewChat flag is read from sessionStorage so that refreshes of a new chat page won't try to fetch data.
   */
  useEffect(() => {
    // If we already have a chatThreadId, do nothing.
    if (chatThreadId) return;
  
    const chatIdFromUrl = searchParams.get("chatId");
    if (!chatIdFromUrl) {
      const newChatId = crypto.randomUUID();
      setChatThreadId(newChatId);
      router.replace(`?chatId=${newChatId}`);
      // We do not run setState again here 
      // because we only do this once when there's no chatThreadId
    } else {
      // If we do have a chatId, set it once.
      setChatThreadId(chatIdFromUrl);
    }
    
    // Since chatThreadId is now set, this won't repeat.
  }, [searchParams, chatThreadId, router]);
  
  /**
   * Fetch chat data if we have a valid chatThreadId and this chat is not marked as new.
   * If the chat doesn't exist (404), we log that it's a new chat and simply return.
   */
  useEffect(() => {
    if (!chatThreadId || isNewChat) return;

    const fetchChatData = async () => {
      try {
        const response = await fetchChat(chatThreadId);
        if (response.status === 404) {
          console.log(
            "No existing chat found. Likely a new chat. Waiting for the first message to create the chat."
          );
          return;
        }
        if (!response.ok) {
          console.error("Failed to fetch chat data:", response.statusText);
          return;
        }
        const chatData = await response.json();
        console.log(chatData);
        const mappedMessages: ChatMessage[] = chatData.messages.map(
          (item: BackendChatMessage, index: number) => ({
            id: index,
            role: item.role,
            name: item.agent_name || "Student",
            time: item.updated_at
              ? new Date(item.updated_at).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
              : "N/A", // Provide a fallback value if `updated_at` is undefined,
            text: item.text,
          })
        );
        setMessages(mappedMessages);
      } catch (error) {
        console.error("Error fetching chat data:", error);
      }
    };

    fetchChatData();
  }, [chatThreadId, isNewChat]);

  /**
   * Converts a bounding box from PDF coordinates to percentage values relative to the PDF size.
   */
  const convertHighlightAreaToPercentage = (
    bbox: Bbox,
    pdfWidth: number,
    pdfHeight: number
  ) => {
    const bboxWidth = bbox.r - bbox.l;
    const bboxHeight = bbox.t - bbox.b;

    return {
      top: ((pdfHeight - bbox.t) / pdfHeight) * 100,
      left: (bbox.l / pdfWidth) * 100,
      width: (bboxWidth / pdfWidth) * 100,
      height: (bboxHeight / pdfHeight) * 100,
    };
  };

  /**
   * Handles sending a chat message.
   * It updates local state immediately and sends the message to the backend.
   * On a successful response, it appends the AI reply and persists the conversation.
   * Once the chat is persisted, we clear the "new chat" flag.
   */
  const handleSendMessage = useCallback(
    async (message: string, selectedClass: string) => {
      if (!chatThreadId) return;

      setErrorMessage(null);

      // Append student message locally
      const studentMessage: ChatMessage = {
        id: Date.now(),
        role: "student",
        name: "Student",
        time: new Date().toLocaleTimeString(),
        text: message,
      };
      setMessages((prev) => [...prev, studentMessage]);

      try {
        // Send user message and receive AI response
        const responseData: ChatResponse = await sendChatMessage(
          message,
          chatThreadId
        );

        // If we receive AI response
        if (responseData.response) {
          const aiMessage: ChatMessage = {
            id: Date.now() + 1,
            role: "ai",
            name: "Chiron TA",
            time: new Date().toLocaleTimeString(),
            text: responseData.response,
          };
          setMessages((prev) => [...prev, aiMessage]);

          // Prepare backend messages (for mongodb) with a shared timestamp
          const timestamp = new Date().toISOString();
          const studentBackendMessage = {
            role: "student",
            text: message,
            tool_call_res: null,
            agent_name: null,
            created_at: timestamp,
            updated_at: timestamp,
          };
          const aiBackendMessage = {
            role: "ai",
            text: responseData.response,
            tool_call_res: null,
            agent_name: "Chiron TA",
            created_at: timestamp,
            updated_at: timestamp,
          };

          // Update MongoDB
          try {
            const chatResponse = await fetchChat(chatThreadId);
            if (chatResponse.status === 404) {
              // Create a new chat if none exists
              const createResponse = await createChat(
                chatThreadId,
                studentBackendMessage,
                aiBackendMessage,
                selectedClass
              );
              if (!createResponse) {
                // ✅ Check for null first
                console.error("Failed to create chat: No response received.");
              } else if (!createResponse.ok) {
                console.error(
                  "Failed to create chat:",
                  createResponse.statusText
                );
              } else {
                
              }
            } else if (chatResponse.ok) {
              // Append messages to the existing chat
              const studentAppend = await appendMessageToChat(
                chatThreadId,
                studentBackendMessage
              );
              if (!studentAppend.ok) {
                console.error(
                  "Failed to append student message:",
                  studentAppend.statusText
                );
              }
              const aiAppend = await appendMessageToChat(
                chatThreadId,
                aiBackendMessage
              );
              if (!aiAppend.ok) {
                console.error(
                  "Failed to append AI message:",
                  aiAppend.statusText
                );
              }
            }
            // Clear the new chat flag once the chat is persisted.
            if (isNewChat) {
              setIsNewChat(false);
              sessionStorage.removeItem("isNewChat");
            }
          } catch (persistError) {
            console.error("Error persisting chat data:", persistError);
          }
        }

        // Process any tool results from the response
        if (
          responseData.tool_results &&
          Array.isArray(responseData.tool_results) &&
          responseData.tool_results.length > 0
        ) {
          const firstToolResult = responseData.tool_results[0];
          const pageBboxesPerToolResult: PageBbox[][] = firstToolResult.map(
            (result: ToolResult) => extractPageBboxes([result])
          );
          setPageBboxes(pageBboxesPerToolResult);
        }
      } catch (sendError) {
        console.error("Error sending message:", sendError);
        setErrorMessage(
          "There was an error sending your message. Please try again later."
        );
      }
    },
    [chatThreadId, isNewChat]
  );

  /**
   * Starts a new chat session by generating a new UUID, resetting messages, updating the URL,
   * and marking this chat as new in both state and sessionStorage.
   */
  // TODO: EDIT THIS FOR CHAT
  const handleNewChat = useCallback(() => {
    const newChatId = crypto.randomUUID();
    setMessages(INITIAL_MESSAGES);
    setChatThreadId(newChatId);
    setPageJumpNumber(0);
    setIsNewChat(true);
    sessionStorage.setItem("isNewChat", "true");
    router.push(`?chatId=${newChatId}`);
  }, [router]);

  /**
   * Handles clicking a source item, setting the corresponding highlighted areas and page jump.
   */
  const handleSourceClick = useCallback(
    (sourceIndex: number) => {
      const sourceBboxes = pageBboxes[sourceIndex - 1];
      if (!sourceBboxes || sourceBboxes.length === 0) {
        console.warn(`No page bbox found for source ${sourceIndex}`);
        return;
      }

      const { width: pdfWidth, height: pdfHeight } = pdfSize;
      const highlightAreasForSource = sourceBboxes.map((item) => {
        const converted = convertHighlightAreaToPercentage(
          item.bbox,
          pdfWidth,
          pdfHeight
        );
        return { ...converted, pageIndex: item.page_number - 1 };
      });
      setHighlightAreas(highlightAreasForSource);

      // Jump to the first page of the selected source
      setPageJumpNumber(sourceBboxes[0].page_number - 1);
      setJumpTrigger((prev) => prev + 1);
    },
    [pageBboxes, pdfSize]
  );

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
          onPageSizeChange={(size) => setPdfSize(size)}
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
