import React from "react";
import "./styles/Separator.css";

export const Separator = () => {
  return (
    <div className="separator-container">
      <div className="separator-line"></div>
      <div className="separator-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 4L10.59 5.41L16.17 11H4V13H16.17L10.59 18.59L12 20L20 12L12 4Z" fill="url(#separator-gradient)" />
          <defs>
            <linearGradient id="separator-gradient" x1="4" y1="12" x2="20" y2="12" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366F1" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="separator-line"></div>
    </div>
  );
};

export default Separator;
