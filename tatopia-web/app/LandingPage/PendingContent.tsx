import React from 'react';
import "./styles/main-content.css";

interface MainContentProps {
    scrollToViewSection: () => void;
    pageName: string;
}
  
export const PendingContent: React.FC<MainContentProps> = ({ pageName }) => {
  return (
    <div className="main-content">
      <div className="main-title">
        <h1 className="main-heading">
           {pageName}
        </h1>
      </div>
      <p className="main-description blinking-glow">
        Please stay tuned! This feature is in development and coming soon!
      </p>
    </div>
  );
};

export default PendingContent;
