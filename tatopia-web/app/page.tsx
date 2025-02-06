"use client";

import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoadingProvider } from './ui/common/LandingPage/contexts/LoadingContext';
import { LoadingSpline } from './ui/common/LandingPage/LoadingSpline';
import { HomePage } from './ui/common/LandingPage/pages/HomePage';
import  StudentLogin  from './ui/common/LandingPage/pages/StudentLogin';
import  ProfessorLogin  from './ui/common/LandingPage/pages/ProfessorLogin';

export default function App() {
  return (
    <LoadingProvider>
      <Router>
        <Suspense fallback={<LoadingSpline />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/student-login" element={<StudentLogin />} />
            <Route path="/professor-login" element={<ProfessorLogin />} />
          </Routes>
        </Suspense>
      </Router>
    </LoadingProvider>
  );
}