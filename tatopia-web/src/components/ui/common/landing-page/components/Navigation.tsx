"use client";
import React from "react";
import Link from "next/link";
import "./styles/Navigation.css";

const navItems = [
  { label: "Home", path: "/" },
  { label: "Login", path: "/login" },
  // { label: "Student Register ", path: "/student/register" }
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
