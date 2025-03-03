"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import styles from "./CreateEntities.module.css";
import { apiUrl } from "@/app/RootLayout";

// Define Types
interface Class {
  class_name: string;
  description: string;
  prof_id: string;
  students: string[];
  materials: string[];
}

interface Professor {
  fullname: string;
  username: string;
  password: string;
  email: string;
  role: string;
  classes: string[];
}

interface Student {
  fullname: string;
  username: string;
  password: string;
  email: string;
  role: string;
  classes: string[];
}

export default function CreateEntities() {
  const queryClient = useQueryClient();

  // State for Class Form
  const [classData, setClassData] = useState<Class>({
    class_name: "",
    description: "",
    prof_id: "",
    students: [],
    materials: [],
  });

  // State for Professor Form
  const [professorData, setProfessorData] = useState<Professor>({
    fullname: "",
    username: "",
    password: "",
    email: "",
    role: "professor",
    classes: [],
  });

  // State for Student Form
  const [studentData, setStudentData] = useState<Student>({
    fullname: "",
    username: "",
    password: "",
    email: "",
    role: "student",
    classes: [],
  });

  // Mutation for Creating Class
  const createClassMutation = useMutation({
    mutationFn: async (newClass: Class) => {
      await fetch(`${apiUrl}/mongo_db/classes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClass),
        credentials: "include",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      setClassData({ 
        class_name: "", 
        description: "", 
        prof_id: "", 
        students: [],
        materials: [], 
      });
    },
  });

  // Mutation for Creating Professor
  const createProfessorMutation = useMutation({
    mutationFn: async (newProfessor: Professor) => {
      await fetch(`${apiUrl}/auth/register_professor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProfessor),
        credentials: "include",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professors"] });
      setProfessorData({
        fullname: "",
        username: "",
        password: "",
        email: "",
        role: "professor",
        classes: [],
      });
    },
  });

  // Mutation for Creating Student
  const createStudentMutation = useMutation({
    mutationFn: async (newStudent: Student) => {
      await fetch(`${apiUrl}/auth/register_student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent),
        credentials: "include",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setStudentData({
        fullname: "",
        username: "",
        password: "",
        email: "",
        role: "student",
        classes: [],
      });
    },
  });

  return (
    <div className={styles.container}>
      {/* Create Class Form */}
      <div className={styles.form}>
        <h2>Create Class</h2>
        <input
          className={styles.inputField}
          type="text"
          placeholder="Class Name"
          value={classData.class_name}
          onChange={(e) => setClassData({ ...classData, class_name: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="text"
          placeholder="Description"
          value={classData.description}
          onChange={(e) => setClassData({ ...classData, description: e.target.value })}
        />
        <button
          className={styles.button}
          onClick={() => createClassMutation.mutate(classData)}
          disabled={!classData.class_name || !classData.description}
        >
          Create Class
        </button>
      </div>

      {/* Create Professor Form */}
      <div className={styles.form}>
        <h2>Create Professor</h2>
        <input
          className={styles.inputField}
          type="text"
          placeholder="Professor Name"
          value={professorData.fullname}
          onChange={(e) => setProfessorData({ ...professorData, fullname: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="text"
          placeholder="Username"
          value={professorData.username}
          onChange={(e) => setProfessorData({ ...professorData, username: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="password"
          placeholder="Password"
          value={professorData.password}
          onChange={(e) => setProfessorData({ ...professorData, password: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="email"
          placeholder="Email"
          value={professorData.email}
          onChange={(e) => setProfessorData({ ...professorData, email: e.target.value })}
        />
        <button
          className={styles.button}
          onClick={() => createProfessorMutation.mutate(professorData)}
          disabled={
            !professorData.fullname || !professorData.username || !professorData.password || !professorData.email
          }
        >
          Create Professor
        </button>
      </div>

      {/* Create Student Form */}
      <div className={styles.form}>
        <h2>Create Student</h2>
        <input
          className={styles.inputField}
          type="text"
          placeholder="Student Name"
          value={studentData.fullname}
          onChange={(e) => setStudentData({ ...studentData, fullname: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="text"
          placeholder="Username"
          value={studentData.username}
          onChange={(e) => setStudentData({ ...studentData, username: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="password"
          placeholder="Password"
          value={studentData.password}
          onChange={(e) => setStudentData({ ...studentData, password: e.target.value })}
        />
        <input
          className={styles.inputField}
          type="email"
          placeholder="Email"
          value={studentData.email}
          onChange={(e) => setStudentData({ ...studentData, email: e.target.value })}
        />
        <button
          className={styles.button}
          onClick={() => createStudentMutation.mutate(studentData)}
          disabled={
            !studentData.fullname || !studentData.username || !studentData.password || !studentData.email
          }
        >
          Create Student
        </button>
      </div>
    </div>
  );
}
