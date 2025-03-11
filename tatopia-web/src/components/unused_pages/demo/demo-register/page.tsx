"use client";

import React, { memo } from "react";
import Navigation from "@/components/ui/common/landing-page/components/Navigation";
import AuthRegister from "@/components/ui/student/Auth-register/AuthRegister";
import styles from "./page.module.css";

const DemoRegisterPage = () => {
  return (
    <div className={styles.registerContainer}>
      <div className={styles.navBar}>
        <Navigation />
      </div>

      <div className={styles.registerBox}>
        <AuthRegister />
      </div>
    </div>
  );
};

export default DemoRegisterPage;
