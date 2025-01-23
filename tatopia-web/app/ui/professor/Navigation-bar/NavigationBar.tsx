import React from 'react';
import './NavigationBar.css';

const NavigationBar = () => {
  const navSections = [
    {
      title: "ACADEMIC",
      items: [
        { name: "Dashboard", icon: "🏠" },
        { name: "Schedule", icon: "📅" },
        { name: "Exam Board", icon: "📝" },
        { name: "Homeworks", icon: "📚" },
        { name: "Grade Report", icon: "📊" },
        { name: "Enrolled Courses", icon: "🎓" },
        { name: "Course Plan", icon: "🗂" },
        { name: "Attendance", icon: "✅" },
        { name: "Chatbot TA", icon: "🤖" },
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

  return (
    <nav className="nav-bar">
      <div className="logo">UTOPIA</div>
      <ul className="nav-sections">
        {navSections.map((section, index) => (
          <div key={index}>
            <li className="nav-section-title">{section.title}</li>
            {section.items.map((item, subIndex) => (
              <li key={subIndex} className="nav-item">
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-text">{item.name}</span>
              </li>
            ))}
            {index < navSections.length - 1 && <hr className="nav-divider" />}
          </div>
        ))}
      </ul>
    </nav>
  );
};

export default NavigationBar;
