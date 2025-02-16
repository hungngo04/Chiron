import React from "react";
import "./styles/SectionTitle.css";

interface SectionTitleProps {
  title: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ title }) => {
  return (
    <div className="section-title">
      <h5 className="section-title-text">{title}</h5>
    </div>
  );
};

export default SectionTitle;
