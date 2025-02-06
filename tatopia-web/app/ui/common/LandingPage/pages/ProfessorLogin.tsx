import React from "react";
import SplineScene  from "../SplineScene";
import { LoginForm } from "../LoginForm";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import "../styles/ProfessorLogin.css";
interface ProfessorLoginProps {
  onLogin: () => void; // Accepts a function that gets triggered on form submission
}

const ProfessorLogin: React.FC<ProfessorLoginProps> = ({ onLogin }) => {
  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-black to-black" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(68,51,122,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(68,51,122,0.1)_1px,transparent_1px)] bg-[size:24px_24px]" />
      
      <SplineScene />
      
      <Link to="/" className="fixed top-6 left-6 z-50 flex items-center gap-2 text-white/90 hover:text-white transition-colors">
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </Link>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        {/* Pass `onLogin` properly */}
        <LoginForm userType="professor" onSubmit={onLogin} />
      </div>
    </div>
  );
};

export default ProfessorLogin;
