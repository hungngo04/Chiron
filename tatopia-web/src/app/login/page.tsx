"use client";

import React, { memo } from "react";
import Navigation from "@/components/ui/common/landing-page/components/Navigation";
import AuthLogin from "@/components/ui/common/Auth/AuthLogin";
import styles from "./page.module.css";

const LoginPage = () => {
  const BackgroundVideo = memo(() => (
    <video
      className={styles.backgroundVideo}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    >
      <source src="/videos/background.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  ));
  BackgroundVideo.displayName = "BackgroundVideo";

  return (
    <div className={styles.loginContainer}>
      <div className={styles.backgroundVideoWrapper}>
        <BackgroundVideo />
      </div>
      <div className={styles.navBar}>
        <Navigation />
      </div>

      {/* AuthLogin now handles role selection & login */}
      <AuthLogin />
    </div>
  );
};

export default LoginPage;
