import React from "react";
import styles from "./ChatCard.module.css";

interface ChatCardProps {
  chatId: string;
  chatName: string;
  threadId: string;
  onClick?: (threadId: string) => void;
}

const ChatCard: React.FC<ChatCardProps> = ({ threadId, onClick }) => {
  return (
    <div
      className={styles.courseCard}
      onClick={() => onClick && onClick(threadId)}
      style={{ cursor: "pointer" }}
    >
      <div className={styles.courseName}>
        <h4>{threadId}</h4>
      </div>
    </div>
  );
};

export default ChatCard;
