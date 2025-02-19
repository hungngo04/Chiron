"use client";

import * as React from "react";

import {
  DocumentLoadEvent,
  PdfJs,
  Viewer,
  Worker,
} from "@react-pdf-viewer/core";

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

// TODO: WORK ON API SEARCH BAR FUNCTIONALITY AND TEST
import SearchSidebar from "./APISearchSidebar";
import jumpToPagePlugin from "./JumpToPagePlugin";

interface HighlightExampleProps {
  fileUrl: string;
  toolResultsContent: string[] | null;
  pageJumpNumber: number;
}

const PDFViewer: React.FC<HighlightExampleProps> = ({
  fileUrl,
  toolResultsContent,
  pageJumpNumber,
}) => {
  // STARTUP CODE =================================================
  const [, setCurrentDoc] = React.useState<PdfJs.PdfDocument | null>(null);
  const handleDocumentLoad = (e: DocumentLoadEvent) => {
    setCurrentDoc(e.doc);
  };

  const jumpToPagePluginInstance = jumpToPagePlugin();
  const { jumpToPage } = jumpToPagePluginInstance;

  // TOOLBAR CODE =================================================
  // Removing search, open file, and switch theme from default toolbar
  const transform: TransformToolbarSlot = (slot: ToolbarSlot) => ({
    ...slot,
    ShowSearchPopover: () => <></>,
    Open: () => <></>,
    SwitchTheme: () => <></>,
    SwitchThemeMenuItem: () => <></>,
  });

  // Render toolbar on top
  const renderToolbar = (
    Toolbar: (props: ToolbarProps) => React.ReactElement
  ) => <Toolbar>{renderDefaultToolbar(transform)}</Toolbar>;

  // DEFAULT LAYOUT PLUGIN CODE ======================================
  // Initialize default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin({
    renderToolbar,
    sidebarTabs: () => [
      {
        content: (
          <SearchSidebar
            searchPluginInstance={
              defaultLayoutPluginInstance.toolbarPluginInstance
                .searchPluginInstance
            }
            toolResultsContent={toolResultsContent}
          />
        ),
        icon: <SearchIcon />,
        title: "AI Result",
      },
    ],
    toolbarPlugin: {
      searchPlugin: {
        enableShortcuts: false,
        keyword: toolResultsContent || [], // Pass array of keywords
      },
    },
  });

  // Default layout toolbar configs
  const { renderDefaultToolbar } =
    defaultLayoutPluginInstance.toolbarPluginInstance;
  const { activateTab } = defaultLayoutPluginInstance;

  // HIGHLIGHT PLUGIN CODE ==========================================

  // SEARCH PLUGIN CODE =============================================
  // Get search plugin instance from default
  const searchPluginInstance =
    defaultLayoutPluginInstance.toolbarPluginInstance.searchPluginInstance;

  // REACT HOOKS (useEffect) ========================================
  // Update search keyords (AI Tool results)
  React.useEffect(() => {
    if (toolResultsContent) {
      console.log("Updating search keywords:", toolResultsContent);
      activateTab(0);
      // searchPluginInstance.highlight(toolResultsContent); // Multi-keyword highlight
    }
  }, [toolResultsContent]);

  React.useEffect(() => {
    if (pageJumpNumber) {
      jumpToPage(pageJumpNumber);
    }
  }, [pageJumpNumber]);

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
          plugins={[defaultLayoutPluginInstance, searchPluginInstance, jumpToPagePluginInstance]}
          onDocumentLoad={handleDocumentLoad}
        />
      </div>
    </Worker>
  );
};

export default PDFViewer;
