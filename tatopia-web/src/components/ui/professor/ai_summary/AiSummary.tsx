"use client";

import React, { useEffect, useState } from "react";
import styles from "./AiSummary.module.css";
import { PulseLoader } from "react-spinners";
import 'katex/dist/katex.min.css';
import Latex from 'react-latex-next';
import Dialog from '@mui/material/Dialog';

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

interface Student {
  student_id?: string; // Optional because it has a default factory in Python
  student_name: string;
  username: string;
  password: string;
  email: string;
  role: string;
  classes: string[]; // List of class_ids
  characteristic_id?: string[]; // Optional list of characteristic IDs
}

interface ChatDetails {
  thread_id: string;
  title: string;
}


const AiSummary = () => {
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<Array<{student_id: string, student_name: string}>>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatDetails[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [conversationLoading, setConversationLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState('');
  const [professorUsername, setProfessorUsername] = useState<string | null>(null);

  // Fetch professor information
  const fetchProfessorInfo = async () => {
    try {
      const response = await fetch('http://localhost:8000/auth/me', {
        method: 'GET',
        credentials: 'include', // Ensures cookies are sent
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.warn(`Failed to fetch professor info: ${response.status}`);
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching professor info:', error);
      return null;
    }
  };

  // Fetch classes for the logged-in professor
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // First get professor info
      const professorData = await fetchProfessorInfo();
      if (!professorData || !professorData.username) {
        console.warn("Professor not authenticated or data not available");
        setLoading(false);
        return;
      }
      
      setProfessorUsername(professorData.username);
      
      try {
        // Use the professor username to fetch their classes
        const response = await fetch(`http://localhost:8000/mongo_db/compound/class_list/prof/${professorData.username}`, {
            method: 'GET',
            credentials: "include",
          }
        );
        if (!response.ok) throw new Error("Failed to fetch classes");
        const data = await response.json();
        
        // Map data to the expected format
        const classesWithNames = data.map((c: { class_id: string, class_name: string }) => ({
          class_id: c.class_id,
          class_name: c.class_name,
        }));
        
        setClasses(classesWithNames);
      } catch (error) {
        console.error("Error fetching classes:", error);
        setClasses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch students when a class is selected
  const handleClassClick = async (classInfo: ClassInfo) => {
    setSelectedClass(classInfo);
    setSelectedStudent(null);
    setChats([]);
    setSelectedConversation(null);
  
    try {
      // Use the compound endpoint that requires professor username and class ID
      if (!professorUsername) {
        console.error("Professor username not available");
        return;
      }
      
      const response = await fetch(
        `http://localhost:8000/mongo_db/compound/student_list/${professorUsername}/${classInfo.class_id}`, {
            method: 'GET',
            credentials: "include",
          }
      );
      
      if (!response.ok) throw new Error("Failed to fetch students");
      const studentsData = await response.json();
      
      // Store the complete student objects with both ID and name
      setStudents(studentsData.map((student: Student) => ({
        student_id: student.student_id,
        student_name: student.student_name || student.username || student.student_id
      })));
      
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    }
  };

  // Fetch conversation titles when a student is selected
  const handleStudentClick = async (student_id: string) => {
    if (!selectedClass) {
      console.error("No class selected.");
      return;
    }
  
    setSelectedStudent(student_id);
    setChats([]); // Clear previous chats
    setSelectedConversation(null); // Reset selected conversation
  
    try {
      const response = await fetch(
        `http://localhost:8000/mongo_db/students/${student_id}/conversation_details?class_id=${selectedClass.class_id}`, {
          method: 'GET',
          credentials: "include",
        }
      );
  
      if (!response.ok) return;
  
      const data = await response.json();
      
      // No need for filtering, as the backend now does it
      setChats(data);
    } catch (error) {
      console.error("Error fetching conversation titles:", error);
      setChats([]);
    }
  };
  

  // Fetch conversation details when a title is clicked
  const handleConversationClick = async (thread_id: string) => {
    if (!selectedStudent) return;

    setConversationLoading(true);
    try {
      const response = await fetch(
        `http://localhost:8000/mongo_db/students/conversations/${thread_id}/details`, {
            method: 'GET',
            credentials: "include",
          }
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
                  selectedClass?.class_id === classInfo.class_id ? styles.active : ""
                }`}
                onClick={() => handleClassClick(classInfo)}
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
                  key={student.student_id}
                  className={`${styles.studentItem} ${
                    selectedStudent === student.student_id ? styles.active : ""
                  }`}
                  onClick={() => handleStudentClick(student.student_id)}
                >
                  {student.student_name}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        <h1 className={styles.heading}>
          {selectedClass ? classes.find(c => c.class_id === selectedClass.class_id)?.class_name : "Class Analysis"}
        </h1>
        <span className={styles.studentCount}>
          {selectedClass
            ? `${students.length} students`
            : `${classes.length} classes`}
        </span>

        {selectedStudent ? (
          <div className={styles.studentCard}>
            <h3 className={styles.studentName}>
              {students.find(student => student.student_id === selectedStudent)?.student_name}
            </h3>

            {/* Conversation Titles */}
            <h4 style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              Conversations
            </h4>
            <div className={styles.conversationList}>
              {chats.length > 0 ? (
          chats.map((chat, index) => (
            <button
              key={`${chat.title}-${index}`}
              className={`${styles.conversationButton} ${
                selectedConversation?.title_id === chat.title
            ? styles.active
            : ""
              }`}
              onClick={() => handleConversationClick(chat.thread_id)}
            >
              {chat.title}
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