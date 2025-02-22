"use client";

import React, { useRef, useCallback, memo } from "react";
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

  const BackgroundVideo = memo(() => (
    <video id="background-video" autoPlay muted loop playsInline preload="auto">
      <source src="/videos/background.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  ));

  BackgroundVideo.displayName = "BackgroundVideo";

  return (
    <div className="homepage-container">
      <div id="background-video">
        <BackgroundVideo />
      </div>
      <div className="nav-bar">
        <Navigation />
      </div>

      <div className="content-container">
        {/* Pass the scroll function as a prop */}
        <MainContent scrollToViewSection={scrollToStepOne} />
      </div>

      <div className="separator">
        <Separator />
      </div>

      <div className="section-title-container">
        <SectionTitle title="Chiron offers" />
      </div>

      <div className="feat-container">
        <Features />
      </div>

      <div className="separator">
        <Separator />
      </div>

      <div className="section-title-container">
        <SectionTitle title="Simple Steps to Get Started" />
      </div>

      <div className="step-by-step">
        <StepByStep stepOneRef={stepOneRef} />
      </div>
      <Analytics />
    </div>
  );
};

export default HomePage;
