"use client";

import PDFViewer from "./ui/common/pdf-viewer/PDFViewer";
import ChatBox from "./ui/common/student-chatbox/ChatBox";
import UploadMaterial from "./ui/professor/upload-material/UploadMaterial";
import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    {
      id: 2,
      role: "ai",
      name: "AI Assistant",
      time: "2:46 PM",
      text: "Hey there! I'm your AI teaching assistant. What's your question?",
    },
  ]);

  const handleSendMessage = async (message: string) => {
    // Create and add the student's message
    const newMessage = {
      id: Date.now(),
      role: "student",
      name: "Chang Min Bark",
      time: new Date().toLocaleTimeString(),
      text: message,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    try {
      const response = await fetch("http://127.0.0.1:8002/chat/", {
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

      // Parse the JSON response
      const responseData = await response.json();
      console.log("Parsed response data:", responseData);

      // Destructure the expected fields from the response
      const { response: aiResponse, agent_name, tool_results } = responseData;

      // Check if we have a valid response
      if (aiResponse) {
        const aiMessage = {
          id: Date.now() + 1,
          role: "ai",
          name: agent_name || "TATopia Assistant",
          time: new Date().toLocaleTimeString(),
          text: aiResponse,
          toolResults: tool_results,
        };

        setMessages((prevMessages) => [...prevMessages, aiMessage]);

        // TODO - CM: Parse tool_results and update PDF highlight here
        if (tool_results) {
          console.log(tool_results);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div>
      <UploadMaterial />
      {/* <ExamBoard /> */}
      <PDFViewer fileUrl={"https://arxiv.org/pdf/1708.08021"} />
      {/* ChatBox example usage */}
      {
        <ChatBox
          messages={[
            {
              id: 1,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 2,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 3,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 4,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 5,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 6,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
            {
              id: 7,
              role: "student",
              name: "Chang Min Bark",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam",
            },
            {
              id: 8,
              role: "ai",
              name: "TATopia Assistant",
              time: "2:46 PM",
              text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat conser dolor amer conserlormer",
            },
          ]}
        />
      }
    </div>
  );
}
