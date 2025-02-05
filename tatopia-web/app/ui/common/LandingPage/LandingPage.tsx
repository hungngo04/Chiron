import React from 'react';
import { SplineScene } from './SplineScene';
import { Navigation } from './Navigation';
import { MainContent } from './MainContent';
import { Features } from './Features';

export const HomePage = () => {
  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-black to-black" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(68,51,122,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(68,51,122,0.1)_1px,transparent_1px)] bg-[size:24px_24px]" />
      <SplineScene />
      <Navigation />
      <MainContent />
      <Features />
    </div>
  );
};