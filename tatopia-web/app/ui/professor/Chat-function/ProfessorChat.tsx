import React, { useState } from "react";
import "./ProfessorChat.css";

const ProfChat: React.FC = () => {
  const [modalActive, setModalActive] = useState(false);

  const toggleModal = () => {
    setModalActive(!modalActive);
  };
// THIS IS THE PROFESSOR CHAT FUNCTION
// This chat will pop up then we can edit the prompt and etc
  return (
    <div className="prof-chat">
      {/* Sidebar */}
      <div className="sidebar">
        <ul>
          <li onClick={toggleModal}>AI Chat</li>
          <li>Dashboard</li>
          <li>Settings</li>
        </ul>
      </div>

      {/* Main content */}
      <div className="main">
        <div className="header">Prompt Library</div>
        <div className="prompt-library">
          <div className="prompt-library-sidebar">
            <h2>Prompt Library</h2>
            <button onClick={toggleModal}>Add Prompt</button>
          </div>
          <div className="prompt-library-content">
            {[...Array(4)].map((_, i) => (
              <div className="prompt-item" key={i}>
                <div>Instruction {i + 1}</div>
                <div className="tags">
                  <span>Development</span>
                  <span>Frontend</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalActive && (
        <div>
          <div className="overlay active" onClick={toggleModal}></div>
          <div className="modal active">
            <h2>Add a New Prompt</h2>
            <input type="text" placeholder="Enter prompt details" />
            <button>Save</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfChat;
