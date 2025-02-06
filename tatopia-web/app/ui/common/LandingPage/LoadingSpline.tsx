import React from 'react';
import Spline from '@splinetool/react-spline';
import { motion } from 'framer-motion';
import { GraduationCap, Users, Bot, Layout } from 'lucide-react';
import "./styles/LoadingSpline.css";
export const LoadingSpline = () => {
  return (
    <div className="loading-container">
      <div className="loading-overlay"></div>
      <Spline 
        scene="https://prod.spline.design/loadingdisksanimation1-ac730e8e6ac88625248db01385d932f6/scene.splinecode"
        className="loading-animation"
      />
      <div className="loading-text">
        <h2>Loading...</h2>
        <p>We are preparing your AI-powered experience.</p>
      </div>
    </div>
  );
};

export default LoadingSpline;
