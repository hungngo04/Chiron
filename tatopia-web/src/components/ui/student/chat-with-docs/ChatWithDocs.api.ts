import { ChatResponse } from "./ChatTypes";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function sendChatMessage(
  message: string,
  thread_id: string
): Promise<ChatResponse> {
  const response = await fetch(`${API_URL}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: "user123",
      thread_id: thread_id,
      message,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }
  return await response.json();
}

// Checks if a chat with the given thread ID exists.
export async function fetchChat(chatThreadId: string): Promise<Response> {
  return fetch(`http://127.0.0.1:8000/chiron_db/chats/${chatThreadId}`, {
    method: "GET",
    credentials: "include",
  });
}

// Creates a new chat with initial messages.
export async function createChat(
  chatThreadId: string,
  studentBackendMessage: unknown,
  aiBackendMessage: unknown
  // student_id: string,
  // class_id: string
): Promise<Response> {
  const newChat = {
    thread_id: chatThreadId,
    student_id: "hungngo", // TODO: Replace this with call to backend to get student id
    date_created: new Date().toISOString(),
    class_id: "your_class_id", // TODO: Replace with dropdown in frontend
    has_messages: true,
    messages: [studentBackendMessage, aiBackendMessage],
  };
  return fetch("http://127.0.0.1:8000/chiron_db/chats/", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newChat),
  });
}

// Appends a single message to an existing chat.
export async function appendMessageToChat(
  chatThreadId: string,
  message: any
): Promise<Response> {
  return fetch(
    `http://127.0.0.1:8000/chiron_db/chats/${chatThreadId}/message`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    }
  );
}
