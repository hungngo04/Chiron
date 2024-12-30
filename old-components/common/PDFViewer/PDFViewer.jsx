import React, { useState, useEffect } from "react";
import { PDFViewer } from "@react-pdf/renderer";

const PDFViewer = () => {
  const [pdfUrl, setPdfUrl] = useState(null);

  useEffect(() => {
    // Replace with your API call
    fetch("/api/get-random-pdf")
      .then((response) => response.json())
      .then((data) => {
        setPdfUrl(data.url); // Assuming API returns { url: "path-to-pdf" }
      })
      .catch((error) => console.error("Error fetching PDF:", error));
  }, []);

  if (!pdfUrl) return <div>Loading...</div>;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <Document file={pdfUrl}>
        <Page pageNumber={1} />
      </Document>
    </div>
  );
};

export default PDFViewer;
