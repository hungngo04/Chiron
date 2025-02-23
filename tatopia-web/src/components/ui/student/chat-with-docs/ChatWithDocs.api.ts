import { ChatResponse } from "./ChatTypes";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function sendChatMessage(message: string, thread_id: string): Promise<ChatResponse> {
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
