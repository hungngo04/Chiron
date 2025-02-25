"use client";

import React, { useEffect, useState } from "react";
import styles from "./AiSummary.module.css";
import { PulseLoader } from "react-spinners";
import 'katex/dist/katex.min.css';
import Latex from 'react-latex-next';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';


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


interface ClassInfo {
  class_id: string;
  class_name: string;
}

interface ConversationDetails {
  student_id: string;
  title_id: string;
  summary: string;
  questions: string[];
}

const CLASS_NAMES: { [key: string]: string } = {
  "123": "CSCI 307",
  abc: "CSCI 204",
};

const AiSummary = () => {
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [students, setStudents] = useState<string[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [conversationTitles, setConversationTitles] = useState<string[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [conversationLoading, setConversationLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState('');

  // Fetch classes first
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/summary/classes");
        if (!response.ok) throw new Error("Failed to fetch classes");
        const data = await response.json();
        // Map class_ids to include class names
        const classesWithNames = data.classes.map(
          (c: { class_id: string }) => ({
            class_id: c.class_id,
            class_name: CLASS_NAMES[c.class_id] || c.class_id,
          })
        );
        setClasses(classesWithNames);
      } catch (error) {
        console.error("Error fetching classes:", error);
        setClasses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, []);

  // Fetch students when a class is selected
  const handleClassClick = async (classId: string) => {
    setSelectedClass(classId);
    setSelectedStudent(null);
    setConversationTitles([]);
    setSelectedConversation(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/summary/classes/${classId}/students`
      );
      if (!response.ok) throw new Error("Failed to fetch students");
      const data = await response.json();
      const studentIds = data.students.map(
        (student: { student_id: string }) => student.student_id
      );
      setStudents(studentIds);
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    }
  };

  // Fetch unique student IDs from the chats collection
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/summary/students");
        if (!response.ok) throw new Error("Failed to fetch students");
        const data = await response.json();
        // Extract student_ids from the response
        const studentIds = data.students.map(
          (student: { student_id: string }) => student.student_id
        );
        setStudents(studentIds);
      } catch (error) {
        console.error("Error fetching students:", error);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Fetch conversation titles when a student is selected
  const handleStudentClick = async (studentId: string) => {
    setSelectedStudent(studentId);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/summary/students/${studentId}/conversation_titles`
      );
      if (!response.ok) throw new Error("Failed to fetch conversation titles");
      const data = await response.json();
      console.log("Conversation titles:", data); // Debug log
      setConversationTitles(data.conversation_titles);
      setSelectedConversation(null); // Reset selected conversation
    } catch (error) {
      console.error("Error fetching conversation titles:", error);
      setConversationTitles([]); // Reset on error
    }
  };

  // Fetch conversation details when a title is clicked
  const handleConversationClick = async (titleId: string) => {
    if (!selectedStudent) return;

    setConversationLoading(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/summary/students/${selectedStudent}/conversations/${titleId}/details`
      );
      if (!response.ok) throw new Error("Failed to fetch conversation details");
      const data = await response.json();
      setSelectedConversation(data);
    } catch (error) {
      console.error("Error fetching conversation details:", error);
    } finally {
      setConversationLoading(false);
    }
  };

  const filteredClasses = classes.filter((c) =>
    c.class_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderFormattedText = (text: string) => {
    if (!text) return null;

    // First process the text to handle code blocks
    const withCodeBlocks = text.replace(/```([\s\S]*?)```/g, 
      (match, code) => (
        `<pre class="${styles.codeBlock}"><code>${code.replace(/AiSummary_codeBlock__\w+/g, '')}</code></pre>`
      )
    );

    // Handle bold text (**), quotes, and program-like patterns
    const withQuotes = withCodeBlocks.replace(
      /\*\*([^*]+)\*\*|"([^"]+)"|(?:\b(?:[A-Z][a-z]*(?:\s+[A-Z][a-z]*)+)\b)/g,
      (match, boldText, quote) => {
        if (boldText) return `<span class="${styles.greyBox}">${boldText}</span>`;
        if (quote) return `<span class="${styles.greyBox}">${quote}</span>`;
        return `<span class="${styles.greyBox}">${match}</span>`;
      }
    );

    // Handle inline code terms with backticks
    const withBackticks = withQuotes.replace(/`([^`]+)`/g, 
      (_, term) => `<span class="${styles.blueBox}" data-term="${term}">${term}</span>`
    );

    // Process the text first, then pass it to Latex
    const processedHtml = `<div>${withBackticks}</div>`;
    
    return (
      <div onClick={(e) => handleTermClick(e)}>
        <Latex>{processedHtml}</Latex>
      </div>
    );
  };

  const handleTermClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains(styles.blueBox)) {
      const term = target.getAttribute('data-term');
      if (term) {
        setSelectedTerm(term);
        setOpenDialog(true);
      }
    }
  };

  return (
    <div className={styles.container}>
      {/* Left Sidebar */}
      <div className={styles.sidebar}>
        <h3 className={styles.title}>Class Analysis</h3>

        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search classes..."
          className={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Class List */}
        {loading ? (
          <div className={styles.loading}>Loading classes...</div>
        ) : (
          <ul className={styles.classList}>
            {filteredClasses.map((classInfo) => (
              <li
                key={classInfo.class_id}
                className={`${styles.classItem} ${
                  selectedClass === classInfo.class_id ? styles.active : ""
                }`}
                onClick={() => handleClassClick(classInfo.class_id)}
              >
                {classInfo.class_name}
              </li>
            ))}
          </ul>
        )}

        {/* Student List - Only show when a class is selected */}
        {selectedClass && (
          <>
            <h4 className={styles.subtitle}>Students</h4>
            <ul className={styles.studentList}>
              {students.map((student) => (
                <li
                  key={student}
                  className={`${styles.studentItem} ${
                    selectedStudent === student ? styles.active : ""
                  }`}
                  onClick={() => handleStudentClick(student)}
                >
                  {student}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        <h1 className={styles.heading}>
          {selectedClass ? CLASS_NAMES[selectedClass] : "Class Analysis"}
        </h1>
        <span className={styles.studentCount}>
          {selectedClass
            ? `${students.length} students`
            : `${classes.length} classes`}
        </span>

        {selectedStudent ? (
          <div className={styles.studentCard}>
            <h3 className={styles.studentName}>{selectedStudent}</h3>

            {/* Conversation Titles */}
            <h4 style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              Conversations
            </h4>
            <div className={styles.conversationList}>
              {conversationTitles.length > 0 ? (
                conversationTitles.map((title, index) => (
                conversationTitles.map((title, index) => (
                  <button
                    key={`${title}-${index}`} // Ensures uniqueness
                    className={`${styles.conversationButton} ${
                      selectedConversation?.title_id === title
                        ? styles.active
                        : ""
                    }`}
                    onClick={() => handleConversationClick(title)}
                  >
                    {title}
                  </button>
                ))
                
              ) : (
                <p>No conversations found for this student</p>
              )}
            </div>

            {/* Conversation Details */}
            {conversationLoading ? (
              <div className={styles.loadingContainer}>
                <PulseLoader
                  color="#01b67a"
                  loading={true}
                  size={15}
                  speedMultiplier={0.8}
                />
                <p>Loading conversation details...</p>
              </div>
            ) : selectedConversation && (
              <div className={styles.summaryBox}>
                <h4>Conversation Summary</h4>
                <div className={styles.summaryContent}>
                  {renderFormattedText(selectedConversation.summary)}
                </div>

                {selectedConversation.questions.length > 0 && (
                  <div className={styles.highlightBox}>
                    <h4>Questions Asked</h4>
                    {selectedConversation.questions.map((question, index) => (
                      <div key={index} className={styles.highlight}>
                        {renderFormattedText(question)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className={styles.noSelection}>
            {selectedClass
              ? "Select a student to view their conversations."
              : "Select a class to view its students."}
          </p>
        )}
      </div>

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        PaperProps={{ className: styles.dialogContent }}
      >
        <button 
          className={styles.closeButton}
          onClick={() => setOpenDialog(false)}
        >
          <span className={styles.closeIcon}>×</span>
        </button>
        <h3 className={styles.dialogTitle}>{selectedTerm}</h3>
        <p className={styles.dialogText}>
          Definition and explanation for <strong>{selectedTerm}</strong>. 
          This technical term is commonly used in programming and development contexts.
        </p>
        <a 
          href={`https://developer.mozilla.org/en-US/search?q=${selectedTerm}`} 
          target="_blank" 
          rel="noopener noreferrer"
          className={styles.dialogLink}
        >
          Learn more about {selectedTerm}
        </a>
      </Dialog>
    </div>
  );
};

export default AiSummary;
