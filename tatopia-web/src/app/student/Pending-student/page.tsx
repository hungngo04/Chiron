"use client";

import React, { useRef, useCallback, memo } from "react";
import Navigation from "../../../components/ui/common/(landing-page)/components/Navigation";
import { PendingContent } from "../../../components/ui/common/(landing-page)/components/PendingContent";
import { Separator } from "../../../components/ui/common/(landing-page)/components/Separator";
import "./page.css";

const PendingStudent = () => {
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
        <PendingContent
          scrollToViewSection={scrollToStepOne}
          pageName="Student"
        />
      </div>

      <div className="separator">
        <Separator />
      </div>
    </div>
  );
};

export default PendingStudent;
