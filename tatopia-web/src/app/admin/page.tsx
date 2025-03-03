"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import AdminAssignments from '@/components/ui/admin/Admin-assignments/AdminAssignments';
import CreateEntities from '@/components/ui/admin/Create-entities/CreateEntities';
import styles from './page.module.css';
import { apiUrl } from '../RootLayout';

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include', // Ensures cookies (sessions) are sent
      });

      if (response.ok) {
        router.push('/login'); // Redirect to login page after logout
      } 
    } catch {
      // console.error('Error logging out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Logout Button */}
      <div className={styles.logoutContainer}>
        <button onClick={handleLogout} className={styles.logoutButton} disabled={loading}>
          {loading ? 'Logging out...' : 'Logout'}
        </button>
      </div>

      <div className={styles.section}>
        <h1 className={styles.title}>Admin Assignments</h1>
        <AdminAssignments />
      </div>

      <div className={styles.section}>
        <h1 className={styles.title}>Create Classes & Professors</h1>
        <CreateEntities />
      </div>
    </div>
  );
}
