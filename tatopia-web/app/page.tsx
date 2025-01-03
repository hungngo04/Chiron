import React from 'react';
import NavigationBar from './ui/professor/Navigation-bar/NavigationBar'; 
import ExamBoard from './ui/common/ExamBoard';
import CalendarComponent from './ui/common/CalendarComponent'; 

export default function Home() {
  return (
    <div style={{ display: 'flex' }}>
      {/* Navigation Bar on the left */}
      <NavigationBar />

      <div style={{ marginLeft: '250px', padding: '20px', flex: 1 }}>
        {/* Exam Board */}
        <ExamBoard />

        {/* Calendar Component */}
        <div style={{ marginTop: '20px' }}>
          <CalendarComponent />
        </div>
      </div>
    </div>
  );
}
