"use client";

import { useState } from "react";
import styles from "./ChatWithDocs.module.css"; // Import module CSS
import PDFViewer from "../../common/pdf-viewer/PDFViewer";
import ChatBox, { ChatMessage } from "./student-chatbox/ChatBox";

interface ToolResult {
  page_number: number;
  source: string;
  content: string;
}

interface SourceMapEntry {
  page_number: number;
  document_name: string;
}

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

  const [toolResultsContent, setToolResultsContent] = useState<string[] | null>(
    null
  );
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(1);
  const [jumpTrigger, setJumpTrigger] = useState<number>(0);
  const [sourceMap, setSourceMap] = useState<Record<number, SourceMapEntry>>({});

  const handleSendMessage = async (message: string) => {
    const newMessage: ChatMessage = {
      id: Date.now(),
      role: "student",
      name: "Chang Min Bark",
      time: new Date().toLocaleTimeString(),
      text: message,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: "user123",
          thread_id:
            "02b78c132452112124d7-a52dfaaadddsdfdddsfdf0b-4123sss2dd3276-97cccc12121ddddaaa2bc-10722f7786d5",
          message: message,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const responseData = await response.json();
      console.log("Parsed response data:", responseData);

      const { response: aiResponse, tool_results } = responseData;

      if (aiResponse) {
        const aiMessage: ChatMessage = {
          id: Date.now() + 1,
          role: "ai",
          name: "Chiron TA",
          time: new Date().toLocaleTimeString(),
          text: aiResponse,
        };
        setMessages((prevMessages) => [...prevMessages, aiMessage]);
      }

      if (tool_results) {
        console.log("original", tool_results[0]);

        const newSourceMap: Record<number, SourceMapEntry> = tool_results[0].reduce(
          (acc: Record<number, SourceMapEntry>, item: ToolResult, index: number) => {
            acc[index + 1] = { page_number: item.page_number, document_name: item.source };
            return acc;
          },
          {}
        );
        setSourceMap(newSourceMap);
  
        console.log("Source Map:", sourceMap);
  
        const toolContent = parseToolResultsContent(tool_results[0][0].content);
        setToolResultsContent(toolContent);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const parseToolResultsContent = (content: string): string[] => {
    console.log("Raw content received:", content);

    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed.flatMap((entry) => {
          let text: string;
          try {
            text = JSON.parse(entry);
          } catch {
            text = entry;
          }
          return text.split("\n").map((line) => line.trim()).filter((line) => line);
        });
      }
    } catch {
      // If JSON parsing fails, treat the content as a plain string.
    }
    return content.split("\n").map((line) => line.trim()).filter((line) => line);
  };

  const handleSourceClick = (sourceIndex: number) => {
    const entry = sourceMap[sourceIndex];
    if (entry) {
      const newPage = entry.page_number - 1;
      if (newPage === pageJumpNumber) {
        setJumpTrigger((prev) => prev + 1);
      } else {
        setPageJumpNumber(newPage);
        setJumpTrigger((prev) => prev + 1);
      }
    } else {
      console.warn(`No mapping found for source ${sourceIndex}`);
    }
  };


  return (
    <div className={styles.container}>
      <div className={styles.pdfViewer}>
        <PDFViewer
          fileUrl="/materials/CS204S25- Lecture 4 - OOPs continues --  Recursion to come.pdf"
          toolResultsContent={toolResultsContent}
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
            }
        ]}
        />
      </div>
      <div className={styles.chatBox}>
        {/* Pass the setPageJumpNumber function as onSourceClick */}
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
