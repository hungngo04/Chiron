/* eslint-disable */
"use client";

import * as React from "react";
import {
  DocumentLoadEvent,
  PdfJs,
  // SpecialZoomLevel,
  Viewer,
  Worker,
  PageLayout,
  // ScrollMode
} from "@react-pdf-viewer/core";

import { pageNavigationPlugin } from "@react-pdf-viewer/page-navigation";
import { zoomPlugin } from "@react-pdf-viewer/zoom";
import { highlightPlugin, Trigger } from "@react-pdf-viewer/highlight";
import type { HighlightArea, RenderHighlightsProps } from "@react-pdf-viewer/highlight";

import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/highlight/lib/styles/index.css";

import jumpToPagePlugin from "./JumpToPagePlugin";
import MinimalPDFToolbar from "./Toolbar";

interface PDFViewerProps {
  documentName: string;
  fileUrl: string;
  toolResultsContent: string[] | null;
  pageJumpNumber: number;
  jumpTrigger: number;
  highlightAreas: HighlightArea[] | null;
  onPageSizeChange?: (size: { width: number; height: number }) => void;
}

type PaginationProps = {
  children: (props: { currentPage?: number; numberOfPages: number }) => React.ReactNode;
};

const PDFViewer: React.FC<PDFViewerProps> = ({
  documentName,
  fileUrl,
  pageJumpNumber,
  jumpTrigger,
  highlightAreas,
  onPageSizeChange,
}) => {
  const [, setCurrentDocument] = React.useState<PdfJs.PdfDocument | null>(null);
  // const [scale, setScale] = React.useState<number | SpecialZoomLevel>(1);

  // Handle PDF load
  const handleDocumentLoad = (event: DocumentLoadEvent) => {
    setCurrentDocument(event.doc);
    setTotalPages(event.doc.numPages);
  };

  // Jump-to-page plugin
  const jumpToPagePluginInstance = jumpToPagePlugin();
  const { jumpToPage } = jumpToPagePluginInstance;

  // Page navigation plugin
  const pageNavigationPluginInstance = pageNavigationPlugin();
  // We get the "slot" components from the instance:
  const { GoToPreviousPage, GoToNextPage, CurrentPageInput } = pageNavigationPluginInstance;

  // Zoom plugin
  const zoomPluginInstance = zoomPlugin();
  // We get the "slot" components from the instance:
  const { ZoomIn, ZoomOut, CurrentScale } = zoomPluginInstance;

  const [totalPages, setTotalPages] = React.useState<number>(0);

  // Highlight plugin (optional)
  const renderHighlights = (props: RenderHighlightsProps) => (
    <div>
      {highlightAreas
        ?.filter((area) => area.pageIndex === props.pageIndex)
        .map((area, idx) => (
          <div
            key={idx}
            style={{
              background: "yellow",
              opacity: 0.4,
              ...props.getCssProperties(area, props.rotation),
            }}
          />
        ))}
    </div>
  );
  const highlightPluginInstance = highlightPlugin({
    renderHighlights,
    trigger: Trigger.None,
  });

  // Capture page size changes
  const pageLayout: PageLayout = {
    transformSize: ({ size }) => {
      setTimeout(() => {
        if (onPageSizeChange) {
          onPageSizeChange(size);
        }
      }, 0);
      return size;
    },
  };

  // Watch for external triggers to jump pages
  React.useEffect(() => {
    jumpToPage(pageJumpNumber);
  }, [pageJumpNumber, jumpTrigger, jumpToPage]);

  const CustomCurrentPageLabel = React.useCallback(
    ({ children }: PaginationProps) => {
      // Simply use our totalPages state directly
      return children({ numberOfPages: totalPages });
    },
    [totalPages]
  );

  return (
    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
      <div
        style={{
          height: "100vh",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          }}
      >
        {/* Pass the "slot" components down to our minimal toolbar */}
        <div style={{ 
            height: "4.2rem", 
            minHeight: "3.5rem",
            position: "relative",
            width: "100%",
            marginLeft: "0 !important",
          }}>
          <MinimalPDFToolbar
            GoToPreviousPageSlot={GoToPreviousPage}
            GoToNextPageSlot={GoToNextPage}
            CurrentPageInputSlot={CurrentPageInput}
            CurrentPageLabelSlot={CustomCurrentPageLabel}
            ZoomOutSlot={ZoomOut}
            CurrentScaleSlot={CurrentScale}
            ZoomInSlot={ZoomIn}
            documentName={documentName}
          />
        </div>
        <div style={{ flex: 1, overflow: "hidden" }}>
          <Viewer
            fileUrl={fileUrl}
            withCredentials={true}
            pageLayout={pageLayout}
            defaultScale={1}
            enableSmoothScroll={true}
            // scrollMode={ScrollMode.Page}
            plugins={[
              jumpToPagePluginInstance,
              pageNavigationPluginInstance,
              zoomPluginInstance,
              highlightPluginInstance,
            ]}
            onDocumentLoad={handleDocumentLoad}
          />
        </div>
      </div>
    </Worker>
  );
};

export default PDFViewer;
