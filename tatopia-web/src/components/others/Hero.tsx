import React from 'react';
import "../styles/Heros.css";

export const Hero = () => {
  return (
    <div className="hero-container">
      <div className="hero-title-container">
        <h1 className="hero-title">AI <span className="highlight">TA</span></h1>
      </div>
      <p className="hero-description">
        Experience the future of education with personalized AI teaching assistants
        for every subject in your college journey. Enhanced learning, instant support,
        and intelligent feedback at your fingertips.
      </p>
      <div className="hero-buttons">
        <button className="btn primary">Get Started</button>
        <button className="btn secondary">Interested? Contact us!</button>
      </div>
    </div>
  );
};

export default Hero;