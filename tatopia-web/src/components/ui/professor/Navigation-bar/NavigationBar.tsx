import React from "react";
import { useRouter, usePathname } from "next/navigation";
import "./NavigationBar.css";

interface NavigationBarProps {
  isSidebarVisible: boolean;
  toggleSidebar: () => void;
}

// Define the type for a navigation item
interface NavItem {
  name: string;
  icon: string;
  path: string;
  action?: () => void; // Optional function (used for Logout)
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  isSidebarVisible,
  toggleSidebar,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      // Call the FastAPI logout endpoint
      const response = await fetch("http://localhost:8000/auth/logout", {
        method: "POST",
        credentials: "include", // Ensures cookies are sent with the request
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
        { name: "Dashboard", icon: "🏠", path: "/professor/dashboard" },
        {
          name: "Upload Material",
          icon: "📚",
          path: "/professor/upload-material",
        },
        // { name: "AI Chatbot", icon: "🤖", path: "/professor/ai-chatbot" },
        { name: "AI Summary", icon: "📰", path: "/professor/ai-summary" },
      ],
    },
    {
      title: "CLASS MANAGEMENT",
      items: [
        { name: "Manage", icon: "🛠️", path: "/professor/class-management" },
      ],
    },
    // {
    //   title: "ADMINISTRATIVE",
    //   items: [
    //     { name: "Announcements", icon: "📢", path: "/professor/announcements" },
    //   ],
    // },
    {
      title: "SETTINGS",
      items: [
        // {
        //   name: "Account Settings",
        //   icon: "⚙️",
        //   path: "/professor/settings/account",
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
