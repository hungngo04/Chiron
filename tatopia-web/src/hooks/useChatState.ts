import { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BackendChatMessage,
  ChatMessage,
  ChatResponse,
} from "../components/ui/student/chat-with-docs/ChatTypes";

import {
  sendChatMessage,
  fetchChat,
  createChat,
  appendMessageToChat,
  getQdrantCollectionName
} from "../components/ui/student/chat-with-docs/ChatWithDocs.api";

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

export const useChatState = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [chatThreadId, setChatThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isNewChat, setIsNewChat] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /**
   * On mount, parse `chatId` from the URL or create a new one if missing.
   */
  useEffect(() => {
    if (chatThreadId) return;
    if (isNewChat) return;
  
    const chatIdFromUrl = searchParams.get("chatId");
    if (!chatIdFromUrl) {
      // Creating a new chat
      const newChatId = crypto.randomUUID();
      setChatThreadId(newChatId);
      router.replace(`?chatId=${newChatId}`);
      setIsNewChat(true);
      sessionStorage.setItem("isNewChat", "true");
    } else {
      // Using existing chat ID from URL
      setChatThreadId(chatIdFromUrl);
      // Only rely on session storage for newly created chats
      const isNew = sessionStorage.getItem(`isNewChat_${chatIdFromUrl}`) === "true";
      setIsNewChat(isNew);
    }
  }, [searchParams, chatThreadId, router, isNewChat]);
  
  /**
   * Fetch existing chat data if `chatThreadId` is present and the chat is not new.
   */
  useEffect(() => {
    if (!chatThreadId || isNewChat) return;

    const fetchChatData = async () => {
      try {
        const response = await fetchChat(chatThreadId);

        if (response.status === 404) {
          // Chat not found. Possibly a new chat or invalid ID.
          return;
        }

        if (!response.ok) {
          setErrorMessage("Unable to fetch chat data. Please try again later.");
          return;
        }

        const chatData = await response.json();

        // Map the API response to our ChatMessage format
        const mappedMessages: ChatMessage[] = chatData.messages.map(
          (item: BackendChatMessage, index: number) => {
            // Parse tool_call_res if it exists
            let parsedToolResults = null;
            if (item.tool_call_res) {
              try {
                parsedToolResults = JSON.parse(item.tool_call_res);
              } catch {
                // console.error("Error parsing tool_call_res:", e);
              }
            }

            return {
              id: index,
              role: item.role as "student" | "ai",
              name: item.agent_name || "Student",
              time: item.updated_at
                ? new Date(item.updated_at).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })
                : "N/A",
              text: item.text,
              toolResults: parsedToolResults
            };
          }
        );

        setMessages(mappedMessages);
      } catch {
        setErrorMessage("Error fetching chat data. Please try again later.");
      }
    };

    fetchChatData();
  }, [chatThreadId, isNewChat]);

  /**
   * Sends a message to the AI/chat backend.
   */
  const handleSendMessage = useCallback(
    async (message: string, selectedClass: string, topK: number, isInternetSearch: boolean ) => {
      if (!chatThreadId) return;
      if (!message.trim()) {
        // ignore empty messages
        return;
      }

      setErrorMessage(null);

      // 1. Optimistically append student's message to chat
      const studentMessage: ChatMessage = {
        id: Date.now(),
        role: "student",
        name: "Student",
        time: new Date().toLocaleTimeString(),
        text: message,
      };
      setMessages((prev) => [...prev, studentMessage]);

      // Get QDrant collection name for context retrieval
      const qdrant_collection_name = await getQdrantCollectionName(selectedClass) || "default_collection_name";

      try {
        // 2. Call the AI service
        const responseData: ChatResponse = await sendChatMessage(
          message,
          chatThreadId,
          selectedClass,
          qdrant_collection_name,
          topK,
          isInternetSearch
        );

        // 3. If we have an AI response, update local state
        if (responseData.response) {
          const toolResults = responseData.tool_results || [];

          const aiMessage: ChatMessage = {
            id: Date.now() + 1,
            role: "ai",
            name: "Chiron TA",
            time: new Date().toLocaleTimeString(),
            text: responseData.response,
            toolResults: toolResults,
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
            // Store tool results as JSON string in the database
            tool_call_res: responseData.tool_results ? JSON.stringify(responseData.tool_results) : null,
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

          } catch {
            setErrorMessage(
              "There was an error saving your conversation. Please try again."
            );
          }
        }
      } catch {
        setErrorMessage(
          "There was an error sending your message. Please try again later."
        );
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
    setIsNewChat(true);

    sessionStorage.setItem("isNewChat", "true");
    router.push(`?chatId=${newChatId}`);
  }, [router]);

  return {
    chatThreadId,
    messages,
    errorMessage,
    handleSendMessage,
    handleNewChat,
  };
};
