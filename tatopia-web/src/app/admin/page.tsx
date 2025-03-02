import AdminAssignments from '@/components/ui/admin/Admin-assignments/AdminAssignments';
import CreateEntities from '@/components/ui/admin/Create-entities/CreateEntities';
import NavigationBar from '@/components/ui/professor/Navigation-bar/NavigationBar';
import styles from './page.module.css';
import { useState } from 'react';

export default function AdminPage() {
  const [isSidebarVisible, setSidebarVisible] = useState(true);
  
      const toggleSidebar = () => {
        setSidebarVisible(!isSidebarVisible);
      };

  return (
    <div className={styles.container}>
       <NavigationBar
          isSidebarVisible={isSidebarVisible}
          toggleSidebar={toggleSidebar}
        />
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
