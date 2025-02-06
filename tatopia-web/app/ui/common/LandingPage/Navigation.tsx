"use client";
import React from 'react';
import { useNavigate } from 'react-router-dom';
import "./styles/Navigation.css";

const navItems = [
  { label: 'Chiron', path: '/student-login' },
];

const Navigation = () => {
  const navigate = useNavigate();

  return (
    <nav className="nav-container">
      {navItems.map((item, index) => (
        <button
          key={index}
          className="nav-button"
          onClick={() => navigate(item.path)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
};

export default Navigation;
