"use client";

import React, { useState } from "react";
import "./ExamBoard.css";
import { KeyboardArrowUp, KeyboardArrowDown } from "@mui/icons-material";

type Exam = {
  name: string;
  course: string;
  date: string;
  time: string;
  location: string;
  status: string;
};

type SortConfig = {
  key: keyof Exam | null;
  direction: "asc" | "desc";
};

const ExamBoard: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([
    {
      name: "Graphic Design Fundamentals",
      course: "ART101",
      date: "Jan 25, 2024",
      time: "10:00 AM",
      location: "Design Studio A",
      status: "Completed",
    },
    {
      name: "Digital Illustration",
      course: "ART103",
      date: "Feb 5, 2024",
      time: "02:00 PM",
      location: "Computer Lab 2",
      status: "Completed",
    },
    {
      name: "UX/UI Design Principles",
      course: "UXD301",
      date: "Mar 10, 2024",
      time: "01:00 PM",
      location: "Design Lab 1",
      status: "Upcoming",
    },
    {
      name: "History of Design Essay",
      course: "ART101",
      date: "Apr 2, 2024",
      time: "09:45 AM",
      location: "Lecture Hall B",
      status: "Upcoming",
    },
    {
      name: "Product Design Prototype",
      course: "ITD201",
      date: "May 15, 2024",
      time: "11:15 AM",
      location: "Prototype Lab",
      status: "Upcoming",
    },
    {
      name: "Color Theory and Application",
      course: "ART103",
      date: "June 8, 2024",
      time: "02:15 PM",
      location: "Design Studio B",
      status: "Upcoming",
    },
    {
      name: "",
      course: "ART202",
      date: "Nov 20, 2024",
      time: "2:00 PM",
      location: "Design Studio B",
      status: "Upcoming",
    },
  ]);

  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: "asc",
  });

  const sortTable = (key: keyof Exam) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sortedExams = [...exams].sort((a, b) => {
      const valueA = a[key]?.toLowerCase?.() || a[key];
      const valueB = b[key]?.toLowerCase?.() || b[key];

      if (valueA < valueB) return direction === "asc" ? -1 : 1;
      if (valueA > valueB) return direction === "asc" ? 1 : -1;
      return 0;
    });

    setExams(sortedExams);
  };

  const getSortIcon = (key: keyof Exam) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === "asc" ? (
      <KeyboardArrowUp fontSize="small" />
    ) : (
      <KeyboardArrowDown fontSize="small" />
    );
  };

  return (
    <div className="exam-board">
      <h2>Exam Board</h2>
      <table className="exam-table">
        <thead>
          <tr>
            <th onClick={() => sortTable("name")}>
              Exam Name <span>{getSortIcon("name")}</span>
            </th>
            <th onClick={() => sortTable("course")}>
              Course <span>{getSortIcon("course")}</span>
            </th>
            <th onClick={() => sortTable("date")}>
              Date <span>{getSortIcon("date")}</span>
            </th>
            <th onClick={() => sortTable("time")}>
              Time <span>{getSortIcon("time")}</span>
            </th>
            <th onClick={() => sortTable("location")}>
              Location <span>{getSortIcon("location")}</span>
            </th>
            <th onClick={() => sortTable("status")}>
              Status <span>{getSortIcon("status")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {exams.map((exam, index) => (
            <tr key={index}>
              <td>{exam.name || "-"}</td>
              <td>{exam.course}</td>
              <td>{exam.date}</td>
              <td>{exam.time}</td>
              <td>{exam.location}</td>
              <td>
                <span className={`status ${exam.status.toLowerCase()}`}>
                  {exam.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExamBoard;
