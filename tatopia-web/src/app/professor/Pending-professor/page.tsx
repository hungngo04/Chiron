"use client";

import React, { useRef, useCallback, memo } from "react";
import Navigation from "../../../components/ui/common/(landing-page)/components/Navigation";
import { PendingContent } from "../../../components/ui/common/(landing-page)/components/PendingContent";
import { Separator } from "../../../components/ui/common/(landing-page)/components/Separator";
import "./page.css";
import AuthLogin from "../../../components/ui/common/auth/AuthLogin";

// TODO: Add logout in some page
const PendingProfessor = () => {
  const stepOneRef = useRef<HTMLDivElement | null>(null);

  const scrollToStepOne = useCallback(() => {
    if (stepOneRef.current) {
      stepOneRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const BackgroundVideo = memo(() => (
    <video id="background-video" autoPlay muted loop playsInline preload="auto">
      <source src="public/videos/background.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  ));
  BackgroundVideo.displayName = "BackgroundVideo";

  const handleLoginSuccess = () => {
    console.log("Login successful, token:");
    // TODO: Handle login success, e.g. redirect to another page, etc.
  };

  return (
    <div className="homepage-container">
      <div id="background-video">
        <BackgroundVideo />
      </div>
      <div className="nav-bar">
        <Navigation />
      </div>

      <div className="content-container">
        <PendingContent
          scrollToViewSection={scrollToStepOne}
          pageName="Professor"
        />
      </div>

      <div className="separator">
        <Separator />
        <div ref={stepOneRef}>
          <AuthLogin onLoginSuccess={handleLoginSuccess} />
        </div>
      </div>
    </div>
  );
};

export default PendingProfessor;
