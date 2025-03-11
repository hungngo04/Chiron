"use client";

import React, { memo } from "react";
import Navigation from "@/components/ui/common/landing-page/components/Navigation";
import AuthLogin from "@/components/ui/common/auth/AuthLogin";
import styles from "./page.module.css";

const LoginPage = () => {
  return (
    <div className={styles.loginContainer}>
      <div className={styles.navBar}>
        <Navigation />
      </div>

      {/* AuthLogin now handles role selection & login */}
      <AuthLogin />
    </div>
  );
};

export default LoginPage;
