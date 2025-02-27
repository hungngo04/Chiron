import { BackendChatMessage, ChatResponse } from "./ChatTypes";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function sendChatMessage(
  message: string,
  thread_id: string,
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
  return fetch(`http://127.0.0.1:8000/mongo_db/chats/${chatThreadId}`, {
    method: "GET",
    credentials: "include",
  });
}

export async function createChat(
  chatThreadId: string,
  studentBackendMessage: unknown,
  aiBackendMessage: unknown,
  classId: string // ✅ Make class_id dynamic
): Promise<Response | null> {
  // TODO: Replace with localstorage context (student_ID)
  try {
    // Get student ID
    const studentMetaResponse = await fetch("http://localhost:8000/auth/me", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!studentMetaResponse.ok) {
      throw new Error("Error retrieving student metadata");
    }

    const studentMetadata = await studentMetaResponse.json();
    const studentUsername = studentMetadata.username;

    const studentResponse = await fetch(
      `http://localhost:8000/mongo_db/students/username/${studentUsername}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      }
    );

    if (!studentResponse.ok) {
      throw new Error("Error retrieving student object");
    }

    const studentData = await studentResponse.json();
    const studentId = studentData.student_id;

    // Construct new chat object
    const newChat = {
      thread_id: chatThreadId,
      student_id: studentId, // ✅ Use real student ID
      date_created: new Date().toISOString(),
      class_id: classId, // ✅ Use real class ID from frontend dropdown
      has_messages: true,
      messages: [studentBackendMessage, aiBackendMessage],
      title: "New Chat",
    };

    const response = await fetch("http://localhost:8000/mongo_db/chats/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newChat),
    });

    if (!response.ok) {
      throw new Error(
        `Failed to create chat: ${response.status} ${response.statusText}`
      );
    }

    return response; // ✅ Return the actual Response object
  } catch (error) {
    console.error("Error creating chat:", error);
    return null; // ✅ Return `null` instead of a broken promise
  }
}

/**
 * Gets the Qdrant collection name for a class ID.
 * @param classId The ID of the class
 * @returns The Qdrant collection name or null if there was an error
 */
export async function getQdrantCollectionName(classId: string): Promise<string | null> {
  try {
    const response = await fetch(
      `http://localhost:8000/mongo_db/compound/qdrant_collection/${classId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to get collection name: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.collection_name;
  } catch (error) {
    console.error("Error fetching Qdrant collection name:", error);
    return null;
  }
}

// Appends a single message to an existing chat.
export async function appendMessageToChat(
  chatThreadId: string,
  message: BackendChatMessage
): Promise<Response> {
  return fetch(`http://127.0.0.1:8000/mongo_db/chats/${chatThreadId}/message`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
}
