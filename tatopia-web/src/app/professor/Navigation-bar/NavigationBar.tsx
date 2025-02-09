"use client"

import React, { useState } from "react";
import "./NavigationBar.css";

const NavigationBar = ({ onClick }: { onClick: (section: string) => void }) => {
  const [isSidebarVisible, setSidebarVisible] = useState(true); // State to toggle sidebar visibility

  const navSections = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: "🏠" },
        { name: "Exam Board", icon: "📝" },
        { name: "Homeworks", icon: "📚" },
        { name: "Grade Report", icon: "📊" },
        { name: "Enrolled Courses", icon: "🎓" },
        { name: "Course Plan", icon: "🗂" },
        { name: "Attendance", icon: "✅" },
        { name: "AI Chatbot", icon: "🤖" },
      ],
    },
    {
      title: "ADMINISTRATIVE",
      items: [
        { name: "Finance", icon: "💰" },
        { name: "Announcements", icon: "📢" },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        { name: "Account Settings", icon: "⚙️" },
        { name: "Notification Preferences", icon: "🔔" },
        { name: "Logout", icon: "🚪" },
      ],
    },
  ];

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <div className={`sidebar-container ${isSidebarVisible ? "visible" : "hidden"}`}>
      <nav className={`nav-bar ${isSidebarVisible ? "visible" : "hidden"}`}>
        <div className="logo">UTOPIA</div>
        <ul className="nav-sections">
          {navSections.map((section, index) => (
            <div key={index}>
              <li className="nav-section-title">{section.title}</li>
              {section.items.map((item, subIndex) => (
                <li
                  key={subIndex}
                  className="nav-item"
                  onClick={() => onClick(item.name)}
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
        {isSidebarVisible ? "←" : "→"}
      </button>
    </div>
  );
};

export default NavigationBar;