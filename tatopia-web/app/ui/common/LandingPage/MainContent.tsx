// MainContent.tsx - Updated with Gold Glowing Animation
import React from 'react';
import "./styles/main-content.css";
import { Sparkles } from 'lucide-react';

export const MainContent = () => {
  return (
    <div className="main-content">
      <div className="main-title">
        <Sparkles className="sparkles-icon"/>
        <h1 className="main-heading">
          AI <span className="blinking-glow">TA</span>
        </h1>
      </div>
      <p className="main-description blinking-glow">
        Experience the future of education with personalized AI teaching assistants
        for every subject in your college journey. Enhanced learning, instant support,
        and intelligent feedback at your fingertips.
      </p>
      <div className="main-buttons">
        <button className="btn primary">Get Started</button>
        <button className="btn secondary">Learn More</button>
      </div>
    </div>
  );
};

export default MainContent;
