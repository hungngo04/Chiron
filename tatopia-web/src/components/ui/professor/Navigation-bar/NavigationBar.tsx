"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import "./NavigationBar.css";

/* Define the expected prop types */
interface NavigationBarProps {
  isSidebarVisible: boolean;
  toggleSidebar: () => void;
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  isSidebarVisible,
  toggleSidebar,
}) => {
  const router = useRouter();
  const pathname = usePathname(); // Detect current route

  const navSections = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: "🏠", path: "/profesor/dashboard" },
        // { name: "Exam Board", icon: "📝", path: "/professor/exam-board" },
        {
          name: "Upload Material",
          icon: "📚",
          path: "/professor/upload-material",
        },
        // { name: "Grade Report", icon: "📊", path: "/professor/grade-report" },
        // {
        //   name: "Enrolled Courses",
        //   icon: "🎓",
        //   path: "/professor/enrolled-courses",
        // },
        // { name: "Course Plan", icon: "🗂", path: "/professor/course-plan" },
        // { name: "Attendance", icon: "✅", path: "/professor/attendance" },
        { name: "AI Chatbot", icon: "🤖", path: "/professor/ai-chatbot" },
      ],
    },
    {
      title: "ADMINISTRATIVE",
      items: [
        { name: "Announcements", icon: "📢", path: "/professor/announcements" },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        {
          name: "Account Settings",
          icon: "⚙️",
          path: "/professor/settings/account",
        },
        // {
        //   name: "Notification Preferences",
        //   icon: "🔔",
        //   path: "/professor/settings/notifications",
        // },
        { name: "Logout", icon: "🚪", path: "/logout" },
      ],
    },
  ];

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  return (
    <div
      className={`sidebar-container ${isSidebarVisible ? "visible" : "hidden"}`}
    >
      <nav className={`nav-bar ${isSidebarVisible ? "visible" : "hidden"}`}>
        <div className="logo">CHIRON</div>
        <ul className="nav-sections">
          {navSections.map((section, index) => (
            <div key={index}>
              <li className="nav-section-title">{section.title}</li>
              {section.items.map((item, subIndex) => (
                <li
                  key={subIndex}
                  className={`nav-item ${
                    pathname === item.path ? "active" : ""
                  }`}
                  onClick={() => handleNavigation(item.path)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.name}</span>
                </li>
              ))}
              {index < navSections.length - 1 && <hr className="nav-divider" />}
            </div>
          ))}
        </ul>
      </nav>
      <button className="toggle-sidebar-btn" onClick={toggleSidebar}>
        {isSidebarVisible ? "☰" : "→"}
      </button>
    </div>
  );
};

export default NavigationBar;
