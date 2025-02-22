import { ChatResponse } from "./ChatTypes";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const response = await fetch(`${API_URL}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: "user123",
      thread_id:
        "02b78c132452112124d7-a52dfasaadddssdfssdddsfdf0b-4123sssss2dd3276-97cccc12121ssddddaaa2bc-10722f7786d5",
      message,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }
  return await response.json();
}
