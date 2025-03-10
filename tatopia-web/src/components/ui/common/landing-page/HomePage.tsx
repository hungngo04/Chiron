"use client";

import React, { useRef, useCallback } from "react";
import { Analytics } from "@vercel/analytics/react";
import Navigation from "./components/Navigation";
import { MainContent } from "./components/MainContent";
import { Features } from "./components/Features";
import { SectionTitle } from "./components/SectionTitle";
import { StepByStep } from "./components/StepByStep";
import { Separator } from "./components/Separator";
import "./HomePage.css";

export const HomePage = () => {
  const stepOneRef = useRef<HTMLDivElement | null>(null);

  const scrollToStepOne = useCallback(() => {
    if (stepOneRef.current) {
      stepOneRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="homepage-container">
      <div className="nav-bar">
        <Navigation />
      </div>

      <div className="content-container">
        <MainContent scrollToViewSection={scrollToStepOne} />
      </div>

      <div className="separator">
        <Separator />
      </div>

      <div className="section-title-container">
        <SectionTitle 
          title="Chiron offers" 
          subtitle="Powerful features designed specifically for educational environments"
        />
      </div>

      <div className="feat-container">
        <Features />
      </div>

      <div className="separator">
        <Separator />
      </div>

      <div className="section-title-container">
        <SectionTitle 
          title="Simple Steps to Get Started" 
          subtitle="Setting up your AI teaching assistant is easier than you think"
        />
      </div>

      <div className="step-by-step">
        <StepByStep stepOneRef={stepOneRef} />
      </div>
      
      <Analytics />
    </div>
  );
};

export default HomePage;
