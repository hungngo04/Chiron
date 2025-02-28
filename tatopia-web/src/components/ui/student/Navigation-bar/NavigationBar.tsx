"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import "./NavigationBar.css";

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
      const response = await fetch("http://localhost:8000/auth/logout", {
        method: "POST",
        credentials: "include", // 🔥 Ensures cookies are sent with the request
      });

      if (response.ok) {
        console.log("✅ Logout successful");
        router.push("/"); // Redirect to login page after logout
      } else {
        console.error("❌ Logout failed");
      }
    } catch (error) {
      console.error("⚠️ Error during logout:", error);
    }
  };

  // Define navigation sections with properly typed NavItem[]
  const navSections: { title: string; items: NavItem[] }[] = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: "🏠", path: "/student/dashboard" },
        // {
        //   name: "Enrolled Courses",
        //   icon: "🎓",
        //   path: "/student/enrolled-courses",
        // },
        { name: "Virtual TA", icon: "🤖", path: "/student/chat" },
        { name: "Conversations", icon: "🗒️", path: "/student/conversations" },
      ],
    },
    // {
    //   title: "ADMINISTRATIVE",
    //   items: [
    //     { name: "Announcements", icon: "📢", path: "/student/announcements" },
    //   ],
    // },
    {
      title: "SETTINGS",
      items: [
        // {
        //   name: "Account Settings",
        //   icon: "⚙️",
        //   path: "/student/settings/account",
        // },
        { name: "Logout", icon: "🚪", path: "/", action: handleLogout }, // 🔥 Calls `handleLogout`
      ],
    },
    {
      title: "Bugs & Features Feedback",
      items: [
        // {
        //   name: "Account Settings",
        //   icon: "⚙️",
        //   path: "/student/settings/account",
        // },
        { name: "Give us feedback", icon: "💡", path: "https://forms.gle/zk2v2THoRSrJDd5p8", action: () => window.open("https://forms.gle/zk2v2THoRSrJDd5p8", "_blank") },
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
                  onClick={() => handleNavigation(item)}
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
