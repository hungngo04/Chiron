import React from 'react';
import './styles/student-chat-box.css'; // Import global CSS

interface ChatMessage {
  id: string | number;
  role: 'student' | 'ai';
  name: string;
  time: string;
  text: string;
}

interface ChatBoxProps {
  messages: ChatMessage[];
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages }) => {
  return (
    <div className="chatBoxContainer">
      <div className="chatMessage">
        {messages.map((message) => {
          return (
            <div
              key={message.id}
              className={
                'messageBubble ' +
                (message.role === 'student' ? 'studentBubble' : 'aiBubble')
              }
            >
              <div className="chatProfile">
                <div className="avatar"></div>
                <div className="name">
                  <h5>{message.name}</h5>
                </div>
                <div className="time">
                  <p>{message.time}</p>
                </div>
              </div>
              <div className="messageText">
                {message.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChatBox;
