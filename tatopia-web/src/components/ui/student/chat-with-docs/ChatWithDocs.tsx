"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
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
  getQdrantCollectionName
} from "./ChatWithDocs.api";

import { extractPageBboxes } from "./ChatWithDocs.helpers";

/** Initial AI greeting message */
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
  const [originalFileName, setOriginalFileName] = useState<string>("Untitled Document");

  // Track highlight areas for the PDF
  const [highlightAreas, setHighlightAreas] = useState<
    Array<{
      pageIndex: number;
      top: number;
      left: number;
      width: number;
      height: number;
    }>
  >([]);

  // Store the current PDF size for bounding box calculations
  const [pdfSize, setPdfSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 540,
  });

  // Flag indicating whether this chat has not yet been persisted to the backend
  const [isNewChat, setIsNewChat] = useState<boolean>(false);

  // UI state flags
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);

  const [pdfUrl, setPdfUrl] = useState<string>("");
  
  // Use a key to force remounting of PDFViewer only when URL changes
  const pdfViewerKey = useMemo(() => pdfUrl, [pdfUrl]);

  /**
   * On mount, parse `chatId` from the URL or create a new one if missing.
   */
  useEffect(() => {
    if (chatThreadId) return;

    const chatIdFromUrl = searchParams.get("chatId");
    if (!chatIdFromUrl) {
      const newChatId = crypto.randomUUID();
      setChatThreadId(newChatId);
      router.replace(`?chatId=${newChatId}`);
      setIsNewChat(true);
      sessionStorage.setItem("isNewChat", "true");
    } else {
      setChatThreadId(chatIdFromUrl);
      // Check session storage to see if it's a newly created (unsaved) chat
      const isNew = sessionStorage.getItem("isNewChat") === "true";
      setIsNewChat(isNew);
    }
  }, [searchParams, chatThreadId, router]);

  /**
   * Fetch existing chat data if `chatThreadId` is present and the chat is not new.
   */
  useEffect(() => {
    if (!chatThreadId || isNewChat) return;

    const fetchChatData = async () => {
      try {
        setIsLoading(true);
        const response = await fetchChat(chatThreadId);

        if (response.status === 404) {
          // Chat not found. Possibly a new chat or invalid ID.
          // We can silently ignore or display a message if needed.
          return;
        }

        if (!response.ok) {
          setErrorMessage("Unable to fetch chat data. Please try again later.");
          return;
        }

        const chatData = await response.json();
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
              : "N/A",
            text: item.text,
          })
        );
        setMessages(mappedMessages);
      } catch (error) {
        setErrorMessage("Error fetching chat data. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchChatData();
  }, [chatThreadId, isNewChat]);

  /**
   * Convert absolute PDF bounding box coordinates to
   * percentage-based coordinates relative to the PDF viewer.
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
   * Sends a message to the AI/chat backend.
   * - Optimistically updates local state with the student's message.
   * - Fetches the AI response and updates local state.
   * - Ensures the chat is persisted to MongoDB (create if new, otherwise append).
   */
  const handleSendMessage = useCallback(
    async (message: string, selectedClass: string) => {
      if (!chatThreadId) return;
      if (!message.trim()) {
        // ignore empty messages
        return;
      }

      setErrorMessage(null);
      setIsSending(true);

      console.log(selectedClass, "Class")
      // Get QDrant collection name for context retrieval
      let qdrant_collection_name = await getQdrantCollectionName(selectedClass) || "default_collection_name";
      console.log("QDrant collection name: ", qdrant_collection_name)

      // 1. Optimistically append student's message to chat
      const studentMessage: ChatMessage = {
        id: Date.now(),
        role: "student",
        name: "Student",
        time: new Date().toLocaleTimeString(),
        text: message,
      };
      setMessages((prev) => [...prev, studentMessage]);

      try {
        // 2. Call the AI service
        const responseData: ChatResponse = await sendChatMessage(
          message,
          chatThreadId,
          qdrant_collection_name
        );

        // 3. If we have an AI response, update local state
        if (responseData.response) {
          const aiMessage: ChatMessage = {
            id: Date.now() + 1,
            role: "ai",
            name: "Chiron TA",
            time: new Date().toLocaleTimeString(),
            text: responseData.response,
          };
          setMessages((prev) => [...prev, aiMessage]);

          // Prepare messages for backend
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

          // 4. Persist the conversation to MongoDB
          try {
            const chatResponse = await fetchChat(chatThreadId);

            // If chat doesn't exist yet, create it
            if (chatResponse.status === 404) {
              const createResponse = await createChat(
                chatThreadId,
                studentBackendMessage,
                aiBackendMessage,
                selectedClass
              );
              if (!createResponse || !createResponse.ok) {
                setErrorMessage(
                  "Failed to create the new chat. Please try again."
                );
              }
            } else if (chatResponse.ok) {
              // Otherwise, append messages
              const studentAppend = await appendMessageToChat(
                chatThreadId,
                studentBackendMessage
              );
              if (!studentAppend.ok) {
                setErrorMessage("Failed to save your message. Please try again.");
              }
              const aiAppend = await appendMessageToChat(
                chatThreadId,
                aiBackendMessage
              );
              if (!aiAppend.ok) {
                setErrorMessage(
                  "Failed to save the AI's response. Please try again."
                );
              }
            }

            // Clear the "new chat" flag once persisted
            if (isNewChat) {
              setIsNewChat(false);
              sessionStorage.removeItem("isNewChat");
            }
          } catch (persistError) {
            setErrorMessage(
              "There was an error saving your conversation. Please try again."
            );
          }
        }

        // 5. Process any tool results to highlight in the PDF
        if (
          responseData.tool_results &&
          Array.isArray(responseData.tool_results) &&
          responseData.tool_results.length > 0
        ) {
          console.log("responseData.tool_results: \n", responseData.tool_results)
          const firstToolResult = responseData.tool_results[0];
          console.log("firstToolResult: \n", firstToolResult)
          const pageBboxesPerToolResult: PageBbox[][] = firstToolResult.map(
            (result: ToolResult) => extractPageBboxes([result])
          );
          console.log("pageBboxesPerToolResult: \n", pageBboxesPerToolResult)
          setPageBboxes(pageBboxesPerToolResult);
        }
      } catch (sendError) {
        setErrorMessage(
          "There was an error sending your message. Please try again later."
        );
      } finally {
        setIsSending(false);
      }
    },
    [chatThreadId, isNewChat]
  );

  /**
   * Start a new chat session (reset state + generate new chat ID).
   */
  const handleNewChat = useCallback(() => {
    const newChatId = crypto.randomUUID();
    setChatThreadId(newChatId);
    setMessages(INITIAL_MESSAGES);
    setPageJumpNumber(0);
    setIsNewChat(true);

    sessionStorage.setItem("isNewChat", "true");
    router.push(`?chatId=${newChatId}`);
  }, [router]);

  /**
   * Handle source (tool) click, highlight relevant bounding boxes in the PDF.
   */
  const handleSourceClick = useCallback(
    (sourceIndex: number) => {
      const sourceBboxes = pageBboxes[sourceIndex - 1];
      if (!sourceBboxes || sourceBboxes.length === 0) {
        // You may set an error or do nothing
        return;
      }
  
      console.log("Handle source click sourceBboxes: ", sourceBboxes);
  
      // Get the sourceDoc from the first bbox
      const sourceDocPath = sourceBboxes[0].sourceDoc;
      
      if (sourceDocPath) {
        // Reset page jump and highlight areas when loading a new PDF
        // This makes the behavior consistent and prevents unwanted jumps
        // setPageJumpNumber(0);  // Reset to first page
        // setHighlightAreas([]); // Clear highlights
        
        // Process the path to remove "temp/local_storage/" prefix
        const pathParts = sourceDocPath.split('/');
        const fileName = pathParts.length > 2 ? pathParts.slice(2).join('/') : sourceDocPath;

        setOriginalFileName(fileName);
        
        // Format the URL for the PDF viewer
        const newPdfUrl = `http://localhost:8000/file_loader/${fileName}`;
        console.log("Loading PDF: ", newPdfUrl);
        
        // Update the PDF URL
        setPdfUrl(newPdfUrl);
        
        // Add a small delay to allow the PDF to load before highlighting
        setTimeout(() => {
          // Create highlight areas after PDF is loaded
          const { width: pdfWidth, height: pdfHeight } = pdfSize;
          const highlightAreasForSource = sourceBboxes.map((item) => {
            return {
              ...convertHighlightAreaToPercentage(item.bbox, pdfWidth, pdfHeight),
              pageIndex: item.page_number - 1
            };
          });
          
          setHighlightAreas(highlightAreasForSource);
          
          // Jump to the first page of the selected source
          setPageJumpNumber(sourceBboxes[0].page_number - 1);
          setJumpTrigger((prev) => prev + 1);
        }, 0); // Adjust timeout as needed for PDF loading
      } else {
        // If no sourceDoc, just highlight in the current PDF
        const { width: pdfWidth, height: pdfHeight } = pdfSize;
        const highlightAreasForSource = sourceBboxes.map((item) => {
          return {
            ...convertHighlightAreaToPercentage(item.bbox, pdfWidth, pdfHeight),
            pageIndex: item.page_number - 1
          };
        });
        
        setHighlightAreas(highlightAreasForSource);
        
        // Jump to the first page of the selected source
        setPageJumpNumber(sourceBboxes[0].page_number - 1);
        setJumpTrigger((prev) => prev + 1);
      }
    },
    [pageBboxes, pdfSize]
  );

  return (
    <div className={`${styles.container} ${!pdfUrl ? styles.noPdf : ''}`}>
      {errorMessage && <div className={styles.error}>{errorMessage}</div>}

      {pdfUrl && (
          <div className={styles.pdfViewer}>
            <PDFViewer
              key={pdfViewerKey}
              documentName={originalFileName}
              fileUrl={pdfUrl}
              toolResultsContent={null}
              pageJumpNumber={pageJumpNumber}
              jumpTrigger={jumpTrigger}
              highlightAreas={highlightAreas}
              onPageSizeChange={(size) => setPdfSize(size)}
            />
          </div>
     )}
  
      <div className={`${styles.chatBox} ${!pdfUrl ? styles.fullWidthChat : ''}`}>
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          onSourceClick={handleSourceClick}
          onNewChat={handleNewChat}
          threadId={chatThreadId}
        />
      </div>
    </div>
  );
};

export default ChatWithDocs;