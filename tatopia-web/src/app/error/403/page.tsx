import styles from "./page.module.css";
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>403 - Forbidden</h1>
      <p className={styles.message}>
        You don&apos;t have permission to access this page.
      </p>
      <Link href="/" className={styles.homeLink}>
        Go Back Home
      </Link>
    </div>
  );
}
