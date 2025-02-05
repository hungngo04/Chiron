"use client";
import React, { useState } from "react";
import ProfessorChat from "./professor/Chat-function/ProfessorChat/ProfessorChat";
import CourseCard from "./ui/common/CourseCard";
import UploadMaterial from "./professor/Materials/UploadMaterial";
import ExamBoard from "./ui/common/ExamBoard";
import NavigationBar from "./professor/Navigation-bar/NavigationBar";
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
      case "Enrolled Courses":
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
