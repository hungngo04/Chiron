"use client";

import React, { memo } from "react";
import Navigation from "@/components/ui/common/landing-page/components/Navigation";
import AuthRegister from "@/components/ui/student/Auth-register/AuthRegister";
import styles from "./page.module.css";

const RegisterPage = () => {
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
    <div className={styles.registerContainer}>
      <div className={styles.backgroundVideoWrapper}>
        <BackgroundVideo />
      </div>
      <div className={styles.navBar}>
        <Navigation />
      </div>

      {/* AuthRegister now handles register */}
      <AuthRegister />
    </div>
  );
};

export default RegisterPage;
