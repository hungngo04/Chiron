import React from "react";
import styles from "@/components/ui/student/chat-with-docs/ChatWithDocs.module.css";
import PDFViewer from "../../common/pdf-viewer/PDFViewer";

interface PDFContainerProps {
  pdfUrl: string;
  originalFileName: string;
  highlightAreas: Array<{
    pageIndex: number;
    top: number;
    left: number;
    width: number;
    height: number;
  }>;
  pageJumpNumber: number;
  jumpTrigger: number;
  onPageSizeChange: (size: { width: number; height: number }) => void;
}

const PDFContainer: React.FC<PDFContainerProps> = ({
  pdfUrl,
  originalFileName,
  highlightAreas,
  pageJumpNumber,
  jumpTrigger,
  onPageSizeChange,
}) => {
  // Use a key to force remounting of PDFViewer only when URL changes
  const pdfViewerKey = pdfUrl;

  return (
    <div className={styles.pdfViewer}>
      <PDFViewer
        key={pdfViewerKey}
        documentName={originalFileName}
        fileUrl={pdfUrl}
        toolResultsContent={null}
        pageJumpNumber={pageJumpNumber}
        jumpTrigger={jumpTrigger}
        highlightAreas={highlightAreas}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
};

export default PDFContainer;
