"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./styles/Navigation.css";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "Home", path: "/" },
  { label: "Login", path: "/login" },
  // { label: "Student Register ", path: "/student/register" }
  { label: "Professor", path: "/professor-demo" },
  { label: "Student", path: "/student-demo" },
];

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`navigation ${isScrolled ? "scrolled" : ""}`}>
      <div className="nav-container">
        <div className="logo">
          <span className="logo-text">Chiron</span>
          <div className="logo-badge">AI</div>
        </div>

        {/* Mobile menu button */}
        <button 
          className="menu-toggle" 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Nav menu - shows directly on desktop, toggles on mobile */}
        <div className={`nav-menu ${isMenuOpen ? "open" : ""}`}>
          <div className="nav-links">
            {navItems.map((item, index) => (
              <Link key={index} href={item.path} passHref>
                <span className="nav-link">{item.label}</span>
              </Link>
            ))}
          </div>
          
          {/* <div className="nav-buttons">
            <Link href="/login" passHref>
              <button className="btn btn-secondary">Login</button>
            </Link>
            <button className="btn btn-primary">Get Started</button>
          </div> */}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
