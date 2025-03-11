import { useState, useCallback, useRef, useEffect } from "react";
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
  const [isPdfLoaded, setIsPdfLoaded] = useState<boolean>(false);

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
  interface SourceBbox {
    bbox: Bbox;
    page_number: number;
    sourceDoc?: string;
  }  

  // Store the current PDF size for bounding box calculations
  const [pdfSize, setPdfSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 540,
  });

  const [pdfUrl, setPdfUrl] = useState<string>("");
  
  // Store the pending highlight operation
  const pendingHighlightRef = useRef<{
    sourceBboxes: SourceBbox[];
    fileName: string;
  } | null>(null);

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
  
  // This effect processes pending highlights after PDF is loaded
  useEffect(() => {
    if (isPdfLoaded && pendingHighlightRef.current) {
      const { sourceBboxes } = pendingHighlightRef.current;
      
      console.log("Processing pending highlights after PDF loaded", { 
        sourceBboxes, 
        isPdfLoaded, 
        pdfSize 
      });
      
      // Get the current PDF dimensions
      const { width: pdfWidth, height: pdfHeight } = initialPdfSizeRef.current || pdfSize;
      
      // Create highlight areas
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

      // Clear highlights first to force a re-render
      setHighlightAreas([]);

      // Slight delay to ensure the empty array update is processed
      setTimeout(() => {
        setHighlightAreas(highlightAreasForSource);
        setPageJumpNumber(sourceBboxes[0].page_number - 1);
        setJumpTrigger((prev) => prev + 1);
        
        console.log("Highlights applied after PDF load", { 
          highlightAreas: highlightAreasForSource,
          page: sourceBboxes[0].page_number - 1 
        });
      }, 10);
      
      // Clear pending highlight
      pendingHighlightRef.current = null;
    }
  }, [isPdfLoaded, pdfSize]);

  const applyHighlights = useCallback((sourceBboxes: SourceBbox[], fileName = "") => {
    // If file name is provided and different from current, load that PDF
    if (fileName && fileName !== originalFileName) {
      setOriginalFileName(fileName);
      const newPdfUrl = `${apiUrl}/file_loader/${fileName}`;
      setPdfUrl(newPdfUrl);
      
      // Set PDF as not loaded to trigger the loading process
      setIsPdfLoaded(false);
      
      // Store the highlight operation for when PDF loads
      pendingHighlightRef.current = { sourceBboxes, fileName };
      
      console.log("Loading new PDF and deferring highlights", { fileName, sourceBboxes });
    } else if (isPdfLoaded) {
      // If PDF is already loaded, apply highlights immediately
      const { width: pdfWidth, height: pdfHeight } = initialPdfSizeRef.current || pdfSize;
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

      console.log("Applying highlights immediately", { 
        highlightAreas: highlightAreasForSource,
        page: sourceBboxes[0].page_number - 1 
      });

      // Force update by setting to empty array first, then to the new highlights
      setHighlightAreas([]);
      
      // Use setTimeout to ensure the empty array update is processed
      setTimeout(() => {
        setHighlightAreas(highlightAreasForSource);
        setPageJumpNumber(sourceBboxes[0].page_number - 1);
        setJumpTrigger((prev) => prev + 1);
      }, 0);
    } else {
      // PDF isn't loaded yet, store for later
      pendingHighlightRef.current = { sourceBboxes, fileName: "" };
      // console.log("PDF not loaded, storing highlights for later", { sourceBboxes });
    }
  }, [isPdfLoaded, pdfSize]);

  const handleSourceClick = useCallback(
    (sourceIndex: number, messageId: number, messages: ChatMessage[]) => {
      console.log("Source clicked", { sourceIndex, messageId });
      
      // Find the message that contains this source
      const message = messages.find((msg) => msg.id === messageId);

      if (!message) {
        console.warn("Message not found", { messageId });
        return;
      }

      // Check if the message has toolResults
      if (!message.toolResults) {
        console.warn("No tool results in message", { message });
        return;
      }

      // Make sure there's at least one array of tool results
      if (
        !Array.isArray(message.toolResults) ||
        message.toolResults.length === 0
      ) {
        console.warn("Empty tool results array", { toolResults: message.toolResults });
        return;
      }

      // Get the first array of tool results
      const toolResultsArray = message.toolResults[0];

      // Make sure the source index is valid
      if (
        !Array.isArray(toolResultsArray) ||
        sourceIndex > toolResultsArray.length
      ) {
        console.warn("Invalid source index", { sourceIndex, toolResultsLength: toolResultsArray?.length });
        return;
      }

      // Get the specific tool result for this source
      const toolResult = toolResultsArray[sourceIndex - 1]; // Subtract 1 because source indices start at 1
      console.log("Found tool result", { toolResult });

      // Extract bounding boxes
      try {
        const sourceBboxes = extractPageBboxes([toolResult]);
        console.log("Extracted bboxes", { sourceBboxes });

        if (!sourceBboxes || sourceBboxes.length === 0) {
          console.warn("No bounding boxes found");
          return;
        }

        // Get the sourceDoc from the first bbox
        const sourceDocPath = sourceBboxes[0].sourceDoc;

        if (sourceDocPath) {
          // Process the path to remove "temp/local_storage/" prefix
          const pathParts = sourceDocPath.split("/");
          const fileName =
            pathParts.length > 2 ? pathParts.slice(2).join("/") : sourceDocPath;

          console.log("Applying highlights with new PDF", { fileName, sourceBboxes });
          // Apply highlights with the new PDF
          applyHighlights(sourceBboxes, fileName);
        } else {
          console.log("Applying highlights in current PDF", { sourceBboxes });
          // If no sourceDoc, just highlight in the current PDF
          applyHighlights(sourceBboxes);
        }
      } catch (error) {
        // Error processing tool results
        console.error("Error processing tool results:", error);
      }
    },
    [applyHighlights]
  );

  const handlePageSizeChange = useCallback(
    (size: { width: number; height: number }) => {
      if (!initialPdfSizeRef.current) {
        initialPdfSizeRef.current = size;
        setPdfSize(size);
      }
      // Always set PDF loaded to true when size changes
      setIsPdfLoaded(true);
    },
    []
  );

  const resetPdfState = useCallback(() => {
    setPageJumpNumber(0);
    setHighlightAreas([]);
    pendingHighlightRef.current = null;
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
    isPdfLoaded,
  };
};
