"use client";

import React, { useState } from "react";
import NavigationBar from "./ui/professor/Navigation-bar/NavigationBar"; 
import ExamBoard from "./ui/common/ExamBoard";
import ChatBox from "./ui/common/StudentChatBox/ChatBox";
import ProfessorChat from "./ui/professor/Chat-function/ProfessorChat";
import CourseCard from "./ui/common/CourseCard";
import UploadMaterial from "./ui/professor/Materials/UploadMaterial";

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
      case "Course Plan":
        return <UploadMaterial />;
      case "Exam Board":
        return <CourseCard />;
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
