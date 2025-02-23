"use client";

import React, { useEffect, useState } from "react";
import { ClipLoader } from "react-spinners"; // Import the spinner component
import styles from "./AiSummary.module.css";

interface ConversationDetails {
  student_id: string;
  title_id: string;
  summary: string;
  questions: string[];
}

const AiSummary = () => {
  const [students, setStudents] = useState<string[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [conversationTitles, setConversationTitles] = useState<string[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch unique student IDs from the backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/students");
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
        `http://127.0.0.1:8000/students/${studentId}/conversation_titles`
      );
      if (!response.ok) throw new Error("Failed to fetch conversation titles");
      const data = await response.json();
      console.log("Conversation titles:", data);
      setConversationTitles(data.conversation_titles);
      setSelectedConversation(null);
    } catch (error) {
      console.error("Error fetching conversation titles:", error);
      setConversationTitles([]);
    }
  };

  // Fetch conversation details when a title is clicked
  const handleConversationClick = async (titleId: string) => {
    if (!selectedStudent) return;

    setConversationLoading(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/students/${selectedStudent}/conversations/${titleId}/details`
      );
      if (!response.ok) throw new Error("Failed to fetch conversation details");
      const data = await response.json();
      console.log("Conversation details:", data);
      setSelectedConversation(data);
    } catch (error) {
      console.error("Error fetching conversation details:", error);
    } finally {
      setConversationLoading(false);
    }
  };

  const filteredStudents = students.filter((student) =>
    student.toLowerCase().includes(searchQuery.toLowerCase())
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
        {loading ? (
          <div className={styles.loading}>Loading students...</div>
        ) : (
          <ul className={styles.studentList}>
            {filteredStudents.map((student) => (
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
        )}
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        <h1 className={styles.heading}>Student Analysis</h1>
        <span className={styles.studentCount}>{students.length} students</span>

        {selectedStudent && (
          <div className={styles.studentCard}>
            <h3 className={styles.studentName}>{selectedStudent}</h3>

            {/* Conversation Titles */}
            <div className={styles.conversationList}>
              <h4>Conversations</h4>
              {conversationTitles.length > 0 ? (
                conversationTitles.map((title, index) => (
                  <button
                    key={`${title}-${index}`}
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

            {/* Conversation Details with Spinner */}
            {conversationLoading ? (
              <div className={styles.spinnerContainer}>
                <ClipLoader color="#36d7b7" loading={true} size={50} />
              </div>
            ) : (
              selectedConversation && (
                <div className={styles.summaryBox}>
                  <h4>Conversation Summary</h4>
                  <div className={styles.summaryContent}>
                    <p>{selectedConversation.summary}</p>
                  </div>
                  {selectedConversation.questions.length > 0 && (
                    <div className={styles.highlightBox}>
                      <h4>Questions Asked</h4>
                      {selectedConversation.questions.map((question, index) => (
                        <span key={index} className={styles.highlight}>
                          {question}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        {!selectedStudent && (
          <p className={styles.noSelection}>
            Select a student to view their conversations.
          </p>
        )}
      </div>
    </div>
  );
};

export default AiSummary;
