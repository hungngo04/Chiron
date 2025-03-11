import React from "react";
import "./styles/SectionTitle.css";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ title, subtitle }) => {
  return (
    <div className="section-title-wrapper">
      <div className="section-title-line"></div>
      <div className="section-title-content">
        <h2 className="section-title-heading">{title}</h2>
        {subtitle && <p className="section-title-subtitle">{subtitle}</p>}
      </div>
      <div className="section-title-line"></div>
    </div>
  );
};

export default SectionTitle;
