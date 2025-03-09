"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import "./NavigationBar.css";

import { apiUrl } from "@/app/RootLayout";

// Import SVG icons
const HomeIcon = "/icons/home.svg";
const RobotIcon = "/icons/robot.svg";
const ChatIcon = "/icons/chat.svg";
const SettingsIcon = "/icons/settings.svg";
const LogoutIcon = "/icons/logout.svg";
const FeedbackIcon = "/icons/feedback.svg";
const ChevronLeftIcon = "/icons/chevron-left.svg";
const ChevronRightIcon = "/icons/chevron-right.svg";
const MenuIcon = "/icons/menu.svg";

/* Define the expected prop types */
interface NavigationBarProps {
  isSidebarVisible: boolean;
  toggleSidebar: () => void;
}

// Define the structure for a navigation item
interface NavItem {
  name: string;
  icon: string;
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

  // Define navigation sections with properly typed NavItem[]
  const navSections: { title: string; items: NavItem[] }[] = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: HomeIcon, path: "/student/dashboard" },
        { name: "Virtual TA", icon: RobotIcon, path: "/student/chat" },
        { name: "Conversations", icon: ChatIcon, path: "/student/conversations" },
        { name: "Materials", icon: ChatIcon, path: "/student/materials" },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        {
          name: "Account Settings",
          icon: SettingsIcon,
          path: "/student/settings",
        },
        { name: "Logout", icon: LogoutIcon, path: "/", action: handleLogout }, // 🔥 Calls `handleLogout`
      ],
    },
    {
      title: "Bugs & Features Feedback",
      items: [
        { name: "Give us feedback", icon: FeedbackIcon, path: "https://forms.gle/zk2v2THoRSrJDd5p8", action: () => window.open("https://forms.gle/zk2v2THoRSrJDd5p8", "_blank") },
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
          <button className="logo-menu-btn" onClick={toggleSidebar}>
            <Image src={MenuIcon} alt="Toggle Menu" width={18} height={18} />
          </button>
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
                    <Image src={item.icon} alt={item.name} width={20} height={20} />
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
        <Image 
          src={isSidebarVisible ? ChevronLeftIcon : ChevronRightIcon} 
          alt={isSidebarVisible ? "Hide" : "Show"} 
          width={16} 
          height={16} 
        />
      </button>
    </div>
  );
};

export default NavigationBar;


// TO DO 
// Need to add a logo to the navigation bar 
