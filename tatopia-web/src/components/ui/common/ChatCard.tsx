import React from "react";
import styles from "./ChatCard.module.css";

interface ChatCardProps {
  chatId: string;
  chatName: string;
  threadId: string;
}

const ChatCard: React.FC<ChatCardProps> = ({
  threadId,
}) => {
  return (
    <div className={styles.courseCard}>
      <div className={styles.courseName}>
        <h4>{threadId}</h4>
      </div>
    </div>
  );
};

export default ChatCard;
