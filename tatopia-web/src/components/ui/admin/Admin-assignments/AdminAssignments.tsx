"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Select from 'react-select';

import styles from './AdminAssignments.module.css';
import { apiUrl } from "@/app/RootLayout";

// Define Types for API Responses
interface Class {
  class_id: string;
  class_name: string;
}

interface Student {
  student_id: string;
  student_name: string;
  username: string;
}

interface Professor {
  prof_id: string;
  prof_name: string;
  username: string;
}

export default function AdminAssignments() {
  const queryClient = useQueryClient();
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedProfessor, setSelectedProfessor] = useState<string | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  // Fetch Classes
  const { data: classes = [], isLoading: loadingClasses } = useQuery<Class[]>({
    queryKey: ['classes'],
    queryFn: async (): Promise<Class[]> => {
      const res = await fetch(`${apiUrl}/mongo_db/classes/admin/all`, { credentials: 'include' });
      if (!res.ok) throw new Error("Failed to fetch classes");
      return res.json();
    },
    refetchOnWindowFocus: false,
  });

  // Fetch Students
  const { data: students = [], isLoading: loadingStudents } = useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: async (): Promise<Student[]> => {
      const res = await fetch(`${apiUrl}/mongo_db/students/admin/all`, { credentials: 'include' });
      if (!res.ok) throw new Error("Failed to fetch students");
      return res.json();
    },
    refetchOnWindowFocus: false,
  });

  // Fetch Professors
  const { data: professors = [], isLoading: loadingProfessors } = useQuery<Professor[]>({
    queryKey: ['professors'],
    queryFn: async (): Promise<Professor[]> => {
      const res = await fetch(`${apiUrl}/mongo_db/professors/admin/all`, { credentials: 'include' });
      if (!res.ok) throw new Error("Failed to fetch professors");
      return res.json();
    },
    refetchOnWindowFocus: false,
  });

  // Assign Professor to Class
  const assignProfessorMutation = useMutation({
    mutationFn: async () => {
      if (!selectedClass || !selectedProfessor) return;
      await fetch(`${apiUrl}/mongo_db/compound/admin/assign-professor`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ professor_username: selectedProfessor, class_id: selectedClass }),
        credentials: 'include',
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['classes'] }),
  });

  // Assign Students to Class
  const assignStudentsMutation = useMutation({
    mutationFn: async () => {
      if (!selectedClass || selectedStudents.length === 0) return;
      await fetch(`${apiUrl}/mongo_db/compound/admin/assign-students`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_usernames: selectedStudents, class_id: selectedClass }),
        credentials: 'include',
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['classes'] }),
  });

  if (loadingClasses || loadingStudents || loadingProfessors) return <p>Loading...</p>;

  return (
    <div className={styles.container}>

      {/* Assign Professor to Class */}
      <div className={styles.form}>
        <h2 className={styles.sectionTitle}>Assign Professor to Class</h2>
        <div className={styles.selectContainer}>
          <Select
            options={classes.map((cls) => ({ value: cls.class_id, label: cls.class_name }))}
            onChange={(opt) => setSelectedClass(opt?.value || null)}
            placeholder="Select Class"
          />
        </div>
        <div className={styles.selectContainer}>
          <Select
            options={professors.map((prof) => ({ value: prof.username, label: prof.prof_name }))}
            onChange={(opt) => setSelectedProfessor(opt?.value || null)}
            placeholder="Select Professor"
          />
        </div>
        <button className={styles.button} onClick={() => assignProfessorMutation.mutate()} disabled={!selectedClass || !selectedProfessor}>
          Assign Professor
        </button>
      </div>

      {/* Assign Students to Class */}
      <div className={styles.form}>
        <h2 className={styles.sectionTitle}>Assign Students to Class</h2>
        <div className={styles.selectContainer}>
          <Select
            options={classes.map((cls) => ({ value: cls.class_id, label: cls.class_name }))}
            onChange={(opt) => setSelectedClass(opt?.value || null)}
            placeholder="Select Class"
          />
        </div>
        <div className={styles.selectContainer}>
          <Select
            options={students.map((stu) => ({ value: stu.username, label: stu.student_name }))}
            isMulti
            onChange={(opts) => setSelectedStudents(opts ? opts.map((opt) => opt.value) : [])}
            placeholder="Select Students"
          />
        </div>
        <button className={styles.button} onClick={() => assignStudentsMutation.mutate()} disabled={!selectedClass || selectedStudents.length === 0}>
          Assign Students
        </button>
      </div>
    </div>
);

}
