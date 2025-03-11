import React from "react";
import "./styles/MainContent.css";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

interface MainContentProps {
  scrollToViewSection: () => void;
}

export const MainContent: React.FC<MainContentProps> = ({
  scrollToViewSection,
}) => {
  return (
    <div className="main-content">
      {/* Vector shapes as background design elements */}
      <div className="shape shape-1"></div>
      <div className="shape shape-2"></div>
      <div className="shape shape-3"></div>
      
      <div className="main-content-wrapper">
        <div className="hero-badge">
          <Sparkles size={16} className="hero-badge-icon" />
          <span>AI-Powered Teaching Assistant</span>
        </div>
        
        <h1 className="hero-title">
          Chiron AI
          <span className="hero-title">Teaching Assistant</span>
        </h1>
        
        <p className="hero-description">
          Build intelligent teaching assistants your students can talk to anytime, 
          even at 3 AM when you're fast asleep.
        </p>
        
        <div className="hero-buttons">
          <Link href="https://forms.gle/8CgER1gU6wPzrn4JA">
            <button className="hero-btn primary">
              Setup a free demo
              <ArrowRight size={18} className="btn-icon" />
            </button>
          </Link>
          
          <a href="mailto:chiron.ai.ta@gmail.com" className="hero-btn secondary">
            Contact Us
          </a>
        </div>
        
        <div className="hero-stats">
          <div className="stat">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Availability</span>
          </div>
          
          <div className="stat-divider"></div>
          
          <div className="stat">
            <span className="stat-number">100%</span>
            <span className="stat-label">Personalization</span>
          </div>
          
          <div className="stat-divider"></div>
          
          <div className="stat">
            <span className="stat-number">0%</span>
            <span className="stat-label">Frustration</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContent;
