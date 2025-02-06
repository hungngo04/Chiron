"use client";

import React, { useRef } from 'react';
import Navigation from '../Navigation';
import SplineScene from '../SplineScene';
import { MainContent } from '../MainContent';
import { Features } from '../Features';
import '../styles/HomePage.css';

export const HomePage = () => {
  const videoSectionRef = useRef<HTMLDivElement>(null);

  const scrollToVideoSection = () => {
    if (videoSectionRef.current) {
      videoSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="homepage-container">
      <div className="background-overlay"></div>
      <SplineScene />
      <Navigation />
      <MainContent />
      <div className="features-wrapper">
        <Features />
      </div>
      <div className="landing-container">
        <div className="landing-header">
          <button className="ai-powered" onClick={scrollToVideoSection}>AI Powered for Professors</button>
          <button className="ai-powered" onClick={scrollToVideoSection}>AI Powered for Students</button>
        </div>
          <div className="video-section-1ß">
          <video className="feature-video" controls>
            <source src="your-video.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="instruction-section">
          <h2 className="section-title">How AI TA Works</h2>
          <div className="instruction-steps">
            <div className="step">
              <h3>Start with a Prompt</h3>
            </div>
            <div className="step">
              <h3>AI Generates Insights</h3>
            </div>
            <div className="step">
              <h3>Real-Time Collaboration</h3>
            </div>
            <div className="step">
              <h3>Export & Finalize</h3>
            </div>
          </div>
        </div>

        <div className="video-section" ref={videoSectionRef}>
          <video className="feature-video" controls>
            <source src="your-video1.mp4" type="video/mp4" />
          </video>
          <video className="feature-video" controls>
            <source src="your-video2.mp4" type="video/mp4" />
          </video>
          <video className="feature-video" controls>
            <source src="your-video3.mp4" type="video/mp4" />
          </video>
          <video className="feature-video" controls>
            <source src="your-video4.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </div>
  );
};

export default HomePage;