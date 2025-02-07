"use client";
import React from 'react';
import Link from 'next/link';
import "./styles/Navigation.css";

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Professor', path: '/LandingPage/pages/PendingProfessor' },
  { label: 'Student', path: '/LandingPage/pages/PendingStudent' },
];

const Navigation = () => {
  return (
    <nav className="nav-container">
      {navItems.map((item, index) => (
        <Link key={index} href={item.path} passHref>
          <button className="nav-button">{item.label}</button>
        </Link>
      ))}
    </nav>
  );
};

export default Navigation;
