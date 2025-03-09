"use client";

import React, { useState } from "react";
import NavigationBar from "@/components/ui/professor/Navigation-bar/NavigationBar";
import ExamBoard from "@/components/ui/common/exam-board/ExamBoard";
import CourseCard from "@/components/ui/common/course-card/CourseCard";
import styles from "./page.module.css";

const courses = [
  {
    courseName: "Computer Science 101",
    professor: "Dr. Smith",
    schedule: "Mon & Wed",
    time: "10:00 AM - 11:30 AM",
    location: "Room 101",
  },
  {
    courseName: "Data Structures",
    professor: "Dr. Johnson",
    schedule: "Tue & Thu",
    time: "2:00 PM - 3:30 PM",
    location: "Room 202",
  },
  {
    courseName: "Machine Learning",
    professor: "Dr. Lee",
    schedule: "Fri",
    time: "1:00 PM - 3:00 PM",
    location: "AI Lab",
  },
];

const exams = [
  {
    name: "Midterm Exam",
    course: "CS101",
    date: "Mar 15, 2024",
    time: "10:00 AM",
    location: "Main Hall",
    status: "Upcoming",
  },
  {
    name: "Final Exam",
    course: "CS101",
    date: "May 10, 2024",
    time: "2:00 PM",
    location: "Lecture Hall B",
    status: "Upcoming",
  },
  {
    name: "Data Structures Midterm",
    course: "CS102",
    date: "Mar 18, 2024",
    time: "1:00 PM",
    location: "Room 202",
    status: "Upcoming",
  },
];

const ProfessorDashboard = () => {
  const [isSidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <div className={styles.container}>
      {/* Navigation Bar with sidebar control */}
      <NavigationBar
        isSidebarVisible={isSidebarVisible}
        toggleSidebar={toggleSidebar}
      />

      {/* Dashboard Content with Sidebar Effect */}
      <div
        className={`${styles.content} ${
          isSidebarVisible ? styles.sidebarOpen : styles.sidebarClosed
        }`}
      >
        <h1 className={styles.title}>
          Professor Dashboard (WIP - PLEASE IGNORE)
        </h1>

        {/* Course Cards Section */}
        <div className={styles.courseSection}>
          <h2>Your Courses</h2>
          <div className={styles.courseList}>
            {courses.map((course, index) => (
              <CourseCard key={index} {...course} />
            ))}
          </div>
        </div>

        {/* Exam Board Section */}
        <div className={styles.examSection}>
          <h2>Upcoming Exams</h2>
          <ExamBoard exams={exams} />
        </div>
      </div>
    </div>
  );
};

export default ProfessorDashboard;
