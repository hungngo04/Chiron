"use client";

import * as React from "react";
import { DocumentLoadEvent, PdfJs, SpecialZoomLevel, Viewer, Worker } from "@react-pdf-viewer/core";
import {
  type ToolbarProps,
  type ToolbarSlot,
  type TransformToolbarSlot,
} from "@react-pdf-viewer/toolbar";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import { SearchIcon } from "@react-pdf-viewer/search";
import type { HighlightArea, RenderHighlightsProps } from '@react-pdf-viewer/highlight';
import { highlightPlugin, Trigger } from "@react-pdf-viewer/highlight";
import { PageLayout } from "@react-pdf-viewer/core";

import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "@react-pdf-viewer/search/lib/styles/index.css";
import '@react-pdf-viewer/highlight/lib/styles/index.css';

import SearchSidebar from "./APISearchSidebar";
import jumpToPagePlugin from "./JumpToPagePlugin";

interface PDFViewerProps {
  fileUrl: string;
  toolResultsContent: string[] | null;
  pageJumpNumber: number;
  jumpTrigger: number;
  highlightAreas: HighlightArea[] | null;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  fileUrl,
  toolResultsContent=null,
  pageJumpNumber,
  jumpTrigger,
  highlightAreas
}) => {
  // STARTUP CODE =================================================
  const [, setCurrentDoc] = React.useState<PdfJs.PdfDocument | null>(null);
  const handleDocumentLoad = (e: DocumentLoadEvent) => {
    setCurrentDoc(e.doc);

    // Switch to PageFit after getting the page size
    setTimeout(() => {
      console.log("Switching to PageFit...");
      setScale(SpecialZoomLevel.PageFit);
    }, 5);
  };
  const [scale, setScale] = React.useState<number | SpecialZoomLevel>(1);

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

  const renderHighlights = (props: RenderHighlightsProps) => (
    <div>
      {highlightAreas
        ?.filter((area) => area.pageIndex === props.pageIndex)
        .map((area, idx) => (
          <div
            key={idx}
            className="highlight-area"
            style={Object.assign(
              {},
              {
                background: "yellow",
                opacity: 0.4,
              },
              props.getCssProperties(area, props.rotation)
            )}
          />
        ))}
    </div>
  );
  
  const highlightPluginInstance = highlightPlugin({
    renderHighlights,
    trigger: Trigger.None,
  });

  const pageLayout: PageLayout = {
    transformSize: ({ size }) => {
      console.log(`Page size:`, size);
      return size;
    },
  };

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
          pageLayout={pageLayout}
          defaultScale={scale}
          plugins={[
            defaultLayoutPluginInstance,
            searchPluginInstance,
            jumpToPagePluginInstance,
            highlightPluginInstance,
          ]}
          onDocumentLoad={handleDocumentLoad}
        />
      </div>
    </Worker>
  );
};

export default PDFViewer;
