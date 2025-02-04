"use client";

<<<<<<< HEAD
import Link from "next/link";
=======
import React, { useState } from "react";
import ChatBox from "./ui/common/StudentChatBox/ChatBox";
import ProfessorChat from "./ui/professor/Chat-function/ProfessorChat";
import CourseCard from "./ui/common/CourseCard";
import UploadMaterial from "./ui/professor/Materials/UploadMaterial";
import ExamBoard from "./ui/common/ExamBoard";
import NavigationBar from "./ui/professor/Navigation-bar/NavigationBar";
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

{/*
import PDFViewer from "./ui/common/pdf-viewer/PDFViewer";
import ChatBox from "./ui/common/StudentChatBox/ChatBox";
import { useState } from "react";
>>>>>>> fd2170e ( working on the part)

export default function Home() {
  return (
    <div>
<<<<<<< HEAD
      <h1>Welcome to the Next.js App</h1>
      <Link href="/student">
        <button>Go to Student Chat</button>
      </Link>

      <p></p>

      <Link href="/professor/Chat-function/ModelModification">
        <button>Go to Model Modification</button>
      </Link>

      <p></p>

      <Link href="/professor/Chat-function/ProfessorChat">
        <button>Go to ProfessorChat</button>
      </Link>

      <p></p>

      <Link href="/professor/Materials">
        <button>Go to Materials</button>
      </Link>

      <p></p>

      <Link href="/professor/Navigation-bar">
        <button>Go to Navigation-bar</button>
      </Link>

      <p></p>

=======
      {/* <PDFViewer fileUrl={"https://arxiv.org/pdf/1708.08021"} /> 
      <ChatBox messages={messages} onSendMessage={handleSendMessage} />
>>>>>>> fd2170e ( working on the part)
    </div>
  );
}
*/}