"use client";

import React, { useState } from "react";
import styles from "./ExamBoard.module.css";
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

interface ExamBoardProps {
  exams: Exam[];
}

const ExamBoard: React.FC<ExamBoardProps> = ({ exams: initialExams }) => {
  const [exams, setExams] = useState<Exam[]>(initialExams);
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
    <div className={styles.examBoard}>
      <h2>Exam Board</h2>
      <table className={styles.examTable}>
        <thead>
          <tr>
            {["name", "course", "date", "time", "location", "status"].map(
              (key) => (
                <th key={key} onClick={() => sortTable(key as keyof Exam)}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}{" "}
                  <span>{getSortIcon(key as keyof Exam)}</span>
                </th>
              )
            )}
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
                <span
                  className={`${styles.status} ${
                    styles[exam.status.toLowerCase()]
                  }`}
                >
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
