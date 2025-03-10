import React from "react";
import styles from "@/components/ui/student/chat-with-docs/ChatWithDocs.module.css";
import ChatBox from "../../student/chat-with-docs/student-chatbox/ChatBox";
import { ChatMessage } from "../../student/chat-with-docs/ChatTypes";

interface ChatContainerProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, selectedClass: string, topK: number, isInternetSearch: boolean) => void;
  onSourceClick: (sourceIndex: number, messageId: number) => void;
  onNewChat: () => void;
  threadId: string | null;
  fullWidth?: boolean;
}

const ChatContainer: React.FC<ChatContainerProps> = ({
  messages,
  onSendMessage,
  onSourceClick,
  onNewChat,
  threadId,
  fullWidth = false
}) => {
  return (
    <div className={`${styles.chatBox} ${fullWidth ? styles.fullWidthChat : ''}`}>
      <ChatBox
        messages={messages}
        onSendMessage={onSendMessage}
        onSourceClick={onSourceClick}
        onNewChat={onNewChat}
        threadId={threadId}
      />
    </div>
  );
};

export default ChatContainer;
