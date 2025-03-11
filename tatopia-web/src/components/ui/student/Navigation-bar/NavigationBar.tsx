"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import "./NavigationBar.css";
import { apiUrl } from "@/app/RootLayout";

// Import Lucide icons
import {
  Home,
  Bot,
  MessageSquare,
  Settings,
  LogOut,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  // Menu,
  Files
} from "lucide-react";

/* Define the expected prop types */
interface NavigationBarProps {
  isSidebarVisible: boolean;
  toggleSidebar: () => void;
}

// Define the structure for a navigation item
interface NavItem {
  name: string;
  icon: React.ReactNode;
  path: string;
  action?: () => void; // Optional action for items like logout
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  isSidebarVisible,
  toggleSidebar,
}) => {
  const router = useRouter();
  const pathname = usePathname(); // Detect current route

  const handleLogout = async () => {
    try {
      // Call the FastAPI logout endpoint
      const response = await fetch(`${apiUrl}/auth/logout`, {
        method: "POST",
        credentials: "include", // 🔥 Ensures cookies are sent with the request
      });

      if (response.ok) {
        router.push("/"); // Redirect to login page after logout
      } else {
        // console.error("❌ Logout failed");
      }
    } catch {
      // console.error("⚠️ Error during logout:", error);
    }
  };

  // Define navigation sections with Lucide components
  const navSections: { title: string; items: NavItem[] }[] = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: <Home size={20} />, path: "/student/dashboard" },
        { name: "Virtual TA", icon: <Bot size={20} />, path: "/student/chat" },
        { name: "Conversations", icon: <MessageSquare size={20} />, path: "/student/conversations" },
        { name: "Materials", icon: <Files size={20}/>, path: "/student/materials" },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        {
          name: "Account Settings",
          icon: <Settings size={20} />,
          path: "/student/settings",
        },
        { name: "Logout", icon: <LogOut size={20} />, path: "/", action: handleLogout }, // 🔥 Calls `handleLogout`
      ],
    },
    {
      title: "Bugs & Features Feedback",
      items: [
        { 
          name: "Give us feedback", 
          icon: <MessageCircle size={20} />, 
          path: "https://forms.gle/zk2v2THoRSrJDd5p8", 
          action: () => window.open("https://forms.gle/zk2v2THoRSrJDd5p8", "_blank") 
        },
      ],
    },
  ];

  // Properly type `item` as `NavItem`
  const handleNavigation = (item: NavItem) => {
    if (item.action) {
      item.action(); // Execute action if present (e.g., logout)
    } else {
      router.push(item.path);
    }
  };

  return (
    <div
      className={`sidebar-container ${isSidebarVisible ? "visible" : "hidden"}`}
    >
      <nav className={`nav-bar ${isSidebarVisible ? "visible" : "hidden"}`}>
        <div className="logo-container">
          <div className="logo">CHIRON</div>
          {/* <button className="logo-menu-btn" onClick={toggleSidebar}>
            <Menu size={18} />
          </button> */}
        </div>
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
                  onClick={() => handleNavigation(item)}
                >
                  <span className="nav-icon">
                    {item.icon}
                  </span>
                  <span className="nav-text">{item.name}</span>
                </li>
              ))}
              {index < navSections.length - 1 && <hr className="nav-divider" />}
            </div>
          ))}
        </ul>
      </nav>
      <button className="toggle-sidebar-btn" onClick={toggleSidebar}>
        {isSidebarVisible ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </div>
  );
};

export default NavigationBar;
