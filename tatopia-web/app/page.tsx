import CourseCard from "./ui/common/CourseCard";
import ExamBoard from "./ui/common/ExamBoard";
import PDFViewer from "./ui/common/pdf-viewer/PDFViewer";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <div className={styles.examBoard}>
        <ExamBoard />
      </div>
      <div className={styles.courseCard}>
        <CourseCard />
      </div>
      <div className={styles.pdfViewer}>
        <PDFViewer fileUrl="https://arxiv.org/pdf/1708.08021" />
      </div>
    </div>
  );
}
