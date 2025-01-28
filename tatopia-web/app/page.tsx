"use client";

import React, { useState } from "react";
import NavigationBar from "./ui/professor/Navigation-bar/NavigationBar"; 
import ExamBoard from "./ui/common/ExamBoard";
import ChatBox from "./ui/common/StudentChatBox/ChatBox";
import ProfessorChat from "./ui/professor/Chat-function/ProfessorChat";
import CourseCard from "./ui/common/CourseCard";

export default function Home() {
  const [activeWindow, setActiveWindow] = useState<string | null>(null);

  const handleNavigationClick = (section: string) => {
    setActiveWindow(section);
  };

  const renderActiveComponent = () => {
    switch (activeWindow) {
      case "Exam Board":
        return <ExamBoard />;
      case "AI Chatbot":
        return <ProfessorChat />;
      default:
        return <div>Select an option from the navigation bar.</div>;
    }
  };

  return (
    <div style={{ display: "flex" }}>
      {/* Navigation bar */}
      <NavigationBar onClick={handleNavigationClick} />

      {/* Main content */}
      <div style={{ flexGrow: 1, padding: "20px", overflowY: "auto" }}>
        {renderActiveComponent()}
      </div>
    </div>
  );
}
