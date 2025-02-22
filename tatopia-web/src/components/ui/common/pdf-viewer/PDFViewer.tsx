"use client";

import * as React from "react";
import { DocumentLoadEvent, PdfJs, Viewer, Worker } from "@react-pdf-viewer/core";
import {
  type ToolbarProps,
  type ToolbarSlot,
  type TransformToolbarSlot,
} from "@react-pdf-viewer/toolbar";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import { SearchIcon } from "@react-pdf-viewer/search";

import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "@react-pdf-viewer/search/lib/styles/index.css";

import SearchSidebar from "./APISearchSidebar";
import jumpToPagePlugin from "./JumpToPagePlugin";

interface PDFViewerProps {
  fileUrl: string;
  toolResultsContent: string[] | null;
  pageJumpNumber: number;
  jumpTrigger: number; // <-- New prop
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  fileUrl,
  toolResultsContent,
  pageJumpNumber,
  jumpTrigger,
}) => {
  // STARTUP CODE =================================================
  const [, setCurrentDoc] = React.useState<PdfJs.PdfDocument | null>(null);
  const handleDocumentLoad = (e: DocumentLoadEvent) => {
    setCurrentDoc(e.doc);
  };

  const jumpToPagePluginInstance = jumpToPagePlugin();
  const { jumpToPage } = jumpToPagePluginInstance;

  // TOOLBAR CODE =================================================
  const transform: TransformToolbarSlot = (slot: ToolbarSlot) => ({
    ...slot,
    // ShowSearchPopover: () => <></>,
    // Open: () => <></>,
    SwitchTheme: () => <></>,
    SwitchThemeMenuItem: () => <></>,
  });

  const renderToolbar = (Toolbar: (props: ToolbarProps) => React.ReactElement) => (
    <Toolbar>{renderDefaultToolbar(transform)}</Toolbar>
  );

  // Initialize default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin({
    renderToolbar,
    // sidebarTabs: () => [
    //   {
    //     content: (
    //       <SearchSidebar
    //         searchPluginInstance={
    //           defaultLayoutPluginInstance.toolbarPluginInstance.searchPluginInstance
    //         }
    //         toolResultsContent={toolResultsContent}
    //       />
    //     ),
    //     icon: <SearchIcon />,
    //     title: "AI Result",
    //   },
    // ],
    toolbarPlugin: {
      searchPlugin: {
        enableShortcuts: false,
        keyword: toolResultsContent || [],
      },
    },
  });

  // Accessing the "default" toolbar and "activateTab" method
  const { renderDefaultToolbar } =
    defaultLayoutPluginInstance.toolbarPluginInstance;
  const { activateTab } = defaultLayoutPluginInstance;

  const searchPluginInstance =
    defaultLayoutPluginInstance.toolbarPluginInstance.searchPluginInstance;

  // REACT HOOKS (useEffect) ========================================
  // Update search keywords (AI Tool results)
  React.useEffect(() => {
    if (toolResultsContent) {
      console.log("Updating search keywords:", toolResultsContent);
      activateTab(0);
    }
  }, [toolResultsContent]);

  // The magic: watch both pageJumpNumber *and* jumpTrigger
  React.useEffect(() => {
    console.log("Jumping to page (PDFViewer):", { pageJumpNumber, jumpTrigger });
    jumpToPage(pageJumpNumber);
  }, [pageJumpNumber, jumpTrigger]);

  return (
    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
      <div
        style={{
          border: "1px solid rgba(0, 0, 0, 0.3)",
          height: "95vh",
          width: "100%",
        }}
      >
        <Viewer
          fileUrl={fileUrl}
          plugins={[
            defaultLayoutPluginInstance,
            searchPluginInstance,
            jumpToPagePluginInstance,
          ]}
          onDocumentLoad={handleDocumentLoad}
        />
      </div>
    </Worker>
  );
};

export default PDFViewer;
