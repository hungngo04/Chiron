import { useState, useCallback, useRef } from "react";
import {
  Bbox,
  ChatMessage,
} from "../components/ui/student/chat-with-docs/ChatTypes";
import { extractPageBboxes } from "../components/ui/student/chat-with-docs/ChatWithDocs.helpers";
import { apiUrl } from "@/app/RootLayout";

export const usePdfState = () => {
  const [pageJumpNumber, setPageJumpNumber] = useState<number>(0);
  const [jumpTrigger, setJumpTrigger] = useState<number>(1);
  const [originalFileName, setOriginalFileName] =
    useState<string>("Untitled Document");

  // Track highlight areas for the PDF
  const [highlightAreas, setHighlightAreas] = useState<
    Array<{
      pageIndex: number;
      top: number;
      left: number;
      width: number;
      height: number;
    }>
  >([]);

  // Store the current PDF size for bounding box calculations
  const [pdfSize, setPdfSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 540,
  });

  const [pdfUrl, setPdfUrl] = useState<string>("");

  const initialPdfSizeRef = useRef<{ width: number; height: number } | null>(
    null
  );

  /**
   * Convert absolute PDF bounding box coordinates to
   * percentage-based coordinates relative to the PDF viewer.
   */
  const convertHighlightAreaToPercentage = (
    bbox: Bbox,
    pdfWidth: number,
    pdfHeight: number
  ) => {
    const bboxWidth = bbox.r - bbox.l;
    const bboxHeight = bbox.t - bbox.b;

    return {
      top: ((pdfHeight - bbox.t) / pdfHeight) * 100,
      left: (bbox.l / pdfWidth) * 100,
      width: (bboxWidth / pdfWidth) * 100,
      height: (bboxHeight / pdfHeight) * 100,
    };
  };

  const handleSourceClick = useCallback(
    (sourceIndex: number, messageId: number, messages: ChatMessage[]) => {
      // Find the message that contains this source
      const message = messages.find((msg) => msg.id === messageId);

      if (!message) return;

      // Check if the message has toolResults
      if (!message.toolResults) return;

      // Make sure there's at least one array of tool results
      if (
        !Array.isArray(message.toolResults) ||
        message.toolResults.length === 0
      )
        return;

      // Get the first array of tool results
      const toolResultsArray = message.toolResults[0];

      // Make sure the source index is valid
      if (
        !Array.isArray(toolResultsArray) ||
        sourceIndex > toolResultsArray.length
      )
        return;

      // Get the specific tool result for this source
      const toolResult = toolResultsArray[sourceIndex - 1]; // Subtract 1 because source indices start at 1

      // Extract bounding boxes
      try {
        const sourceBboxes = extractPageBboxes([toolResult]);

        if (!sourceBboxes || sourceBboxes.length === 0) return;

        // Get the sourceDoc from the first bbox
        const sourceDocPath = sourceBboxes[0].sourceDoc;

        if (sourceDocPath) {
          // Process the path to remove "temp/local_storage/" prefix
          const pathParts = sourceDocPath.split("/");
          const fileName =
            pathParts.length > 2 ? pathParts.slice(2).join("/") : sourceDocPath;

          setOriginalFileName(fileName);

          // Format the URL for the PDF viewer
          const newPdfUrl = `${apiUrl}/file_loader/${fileName}`;

          // Update the PDF URL
          setPdfUrl(newPdfUrl);

          // Add a small delay to allow the PDF to load before highlighting
          setTimeout(() => {
            // Create highlight areas after PDF is loaded
            const { width: pdfWidth, height: pdfHeight } =
              initialPdfSizeRef.current || pdfSize;
            const highlightAreasForSource = sourceBboxes.map((item) => {
              return {
                ...convertHighlightAreaToPercentage(
                  item.bbox,
                  pdfWidth,
                  pdfHeight
                ),
                pageIndex: item.page_number - 1,
              };
            });

            setHighlightAreas(highlightAreasForSource);

            // Jump to the first page of the selected source
            setPageJumpNumber(sourceBboxes[0].page_number - 1);
            setJumpTrigger((prev) => prev + 1);
          }, 0);
        } else {
          // If no sourceDoc, just highlight in the current PDF
          const { width: pdfWidth, height: pdfHeight } = pdfSize;
          const highlightAreasForSource = sourceBboxes.map((item) => {
            return {
              ...convertHighlightAreaToPercentage(
                item.bbox,
                pdfWidth,
                pdfHeight
              ),
              pageIndex: item.page_number - 1,
            };
          });

          setHighlightAreas(highlightAreasForSource);

          // Jump to the first page of the selected source
          setPageJumpNumber(sourceBboxes[0].page_number - 1);
          setJumpTrigger((prev) => prev + 1);
        }
      } catch (error) {
        // Error processing tool results
        console.error("Error processing tool results:", error);
      }
    },
    [pdfSize]
  );

  const handlePageSizeChange = useCallback(
    (size: { width: number; height: number }) => {
      if (!initialPdfSizeRef.current) {
        initialPdfSizeRef.current = size;
        setPdfSize(size);
      }
    },
    []
  );

  const resetPdfState = useCallback(() => {
    setPageJumpNumber(0);
    setHighlightAreas([]);
  }, []);

  return {
    pdfUrl,
    originalFileName,
    highlightAreas,
    pageJumpNumber,
    jumpTrigger,
    handleSourceClick,
    handlePageSizeChange,
    resetPdfState,
  };
};
