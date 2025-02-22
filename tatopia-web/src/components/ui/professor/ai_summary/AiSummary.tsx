"use client";

import React, { useEffect, useState } from "react";
import styles from "./AiSummary.module.css";
import { FiEdit, FiTrash2, FiShare2 } from "react-icons/fi";


/*
from this will wil parse the id of the student and then we will fetch the data of the student from the backend

Sample:
[
    {
      "id": 1,
      "name": "Student 1",
      "summary": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus lacinia odio vitae vestibulum vestibulum.",
      "highlights": ["Development", "Frontend Development"]
    },
    {
      "id": 2,
      "name": "Student 2",
      "summary": "Praesent euismod tincidunt augue, ac cursus metus. Nulla et massa vestibulum, porttitor risus eget.",
      "highlights": ["Backend Development"]
    }
  ]
*/
 

interface Student {
    id: number;
    name: string;
    summary: string;
    highlights: string[];
  }
  
  const StudentSummary = () => {
    const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [newStudent, setNewStudent] = useState<Student>({
    id: 0,
    name: "",
    summary: "",
    highlights: [],
  });
  
    useEffect(() => {
      // Fetch student summaries from backend
      const fetchSummaries = async () => {
        try {
          const response = await fetch("http://127.0.0.1:8000/student_summaries");
          if (!response.ok) throw new Error("Failed to fetch data");
          const data = await response.json();
          setStudents(data);
        } catch (error) {
          console.error("Error fetching student summaries:", error);
        } finally {
          setLoading(false);
        }
      };
  
      fetchSummaries();
    }, []);
  
    const handleStudentClick = (student: Student) => {
        setSelectedStudent(student);
      };
    
      const handleAddNew = () => {
        setIsAdding(true);
      };
    
      const handleCancelAdd = () => {
        setIsAdding(false);
        setNewStudent({ id: 0, name: "", summary: "", highlights: [] });
      };
    
      const handleSaveNew = () => {
        if (!newStudent.name.trim() || !newStudent.summary.trim()) return;
    
        const newId = students.length ? Math.max(...students.map((s) => s.id)) + 1 : 1;
        const updatedStudent: Student = {
          ...newStudent,
          id: newId,
          highlights: newStudent.highlights.map((tag) => tag.trim()).filter(Boolean),
        };
    
        setStudents([...students, updatedStudent]);
        setIsAdding(false);
        setNewStudent({ id: 0, name: "", summary: "", highlights: [] });
      };
    
      const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
      return (
        <div className={styles.container}>
          {/* Left Sidebar */}
          <div className={styles.sidebar}>
            <h3 className={styles.title}>Student Analysis</h3>
    
            {/* Search Bar */}
            <input
              type="text"
              placeholder="Search students..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
    
            {/* Student List */}
            <ul className={styles.studentList}>
              {filteredStudents.map((student) => (
                <li
                  key={student.id}
                  className={`${styles.studentItem} ${selectedStudent?.id === student.id ? styles.active : ""}`}
                  onClick={() => handleStudentClick(student)}
                >
                  {student.name}
                </li>
              ))}
            </ul>
    
            {/* Add New Button */}
            <button className={styles.addButton} onClick={handleAddNew}>+ Add New</button>
          </div>
    
          {/* Main Content */}
          <div className={styles.mainContent}>
            <h1 className={styles.heading}>Student Analysis</h1>
            <span className={styles.studentCount}>{students.length} students</span>
            
    
            {selectedStudent ? (
              <div className={styles.studentCard}>
                <h3 className={styles.studentName}>{selectedStudent.name}</h3>
                
                {/* Summary Box */}
                <div className={styles.summaryBox}>
                  <p>{selectedStudent.summary}</p>
                </div>
    
                {/* Highlights - Blue Box */}
                <div className={styles.highlightBox}>
                  {selectedStudent.highlights.map((highlight, index) => (
                    <span key={index} className={styles.highlight}>{highlight}</span>
                  ))}
                </div>
              </div>
            ) : (
              <p className={styles.noSelection}>Select a student to view details.</p>
            )}
    
            {/* Add New Form */}
            {isAdding && (
              <div className={styles.studentCard}>
                <h3 className={styles.studentName}>New Student</h3>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Enter student name"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                />
                <textarea
                  className={styles.input}
                  placeholder="Enter summary"
                  value={newStudent.summary}
                  onChange={(e) => setNewStudent({ ...newStudent, summary: e.target.value })}
                  rows={3}
                />
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Enter highlights (comma-separated)"
                  value={newStudent.highlights.join(", ")}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, highlights: e.target.value.split(",") })
                  }
                />
                <div className={styles.buttonGroup}>
                  <button className={styles.saveButton} onClick={handleSaveNew}>Save</button>
                  <button className={styles.cancelButton} onClick={handleCancelAdd}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    };
    
    export default StudentSummary;