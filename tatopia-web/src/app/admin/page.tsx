import AdminAssignments from '@/components/ui/admin/Admin-assignments/AdminAssignments';
import CreateEntities from '@/components/ui/admin/Create-entities/CreateEntities';
import styles from './page.module.css';

export default function AdminPage() {
  
  return (
    <div className={styles.container}>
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
