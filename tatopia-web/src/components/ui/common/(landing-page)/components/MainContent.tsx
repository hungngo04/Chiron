import React from "react";
import "./styles/MainContent.css";

interface MainContentProps {
  scrollToViewSection: () => void;
}

export const MainContent: React.FC<MainContentProps> = ({
  scrollToViewSection,
}) => {
  return (
    <div className="main-content">
      <div className="main-title">
        <h1 className="main-heading">
          Chiron AI <p></p>
          <span className="blinking-glow">Teaching Assistant</span>
        </h1>
      </div>
      <p className="main-description blinking-glow">
        Build teaching assistants your students can talk to at 3 AM.
      </p>
      <div className="main-buttons">
        {/* Call the prop function when the button is clicked */}
        <button onClick={scrollToViewSection} className="btn primary">
          Get Started
        </button>
        <a href="mailto:chiron.ai.ta@gmail.com" className="btn secondary">
          Interested? Contact us!
        </a>
      </div>
    </div>
  );
};

export default MainContent;
