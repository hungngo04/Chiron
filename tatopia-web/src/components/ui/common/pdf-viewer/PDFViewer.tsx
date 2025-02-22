"use client";

import * as React from "react";
import {
    DocumentLoadEvent,
    PdfJs,
    SpecialZoomLevel,
    Viewer,
    Worker,
    PageLayout,
} from "@react-pdf-viewer/core";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import type { HighlightArea, RenderHighlightsProps } from "@react-pdf-viewer/highlight";
import { highlightPlugin, Trigger } from "@react-pdf-viewer/highlight";

// Import CSS styles for all the plugins
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "@react-pdf-viewer/highlight/lib/styles/index.css";

// Custom jump-to-page plugin
import jumpToPagePlugin from "./JumpToPagePlugin";

/**
 * PDFViewerProps
 * @property {string} fileUrl - URL of the PDF file.
 * @property {string[] | null} toolResultsContent - Array of search keywords.
 * @property {number} pageJumpNumber - Page number to jump to.
 * @property {number} jumpTrigger - Trigger counter for page jump.
 * @property {HighlightArea[] | null} highlightAreas - Areas to highlight.
 * @property {(size: { width: number; height: number }) => void} [onPageSizeChange] - Callback for when the page size changes.
 */
interface PDFViewerProps {
    fileUrl: string;
    toolResultsContent: string[] | null;
    pageJumpNumber: number;
    jumpTrigger: number;
    highlightAreas: HighlightArea[] | null;
    onPageSizeChange?: (size: { width: number; height: number }) => void;
}

/**
 * PDFViewer Component
 *
 * A fully featured PDF viewer using react-pdf-viewer with support for search, highlighting,
 * page jump functionality, and customizable toolbar.
 */
const PDFViewer: React.FC<PDFViewerProps> = ({
    fileUrl,
    toolResultsContent = null,
    pageJumpNumber,
    jumpTrigger,
    highlightAreas,
    onPageSizeChange,
}) => {
    /* --------------------------- State Initialization --------------------------- */

    // PDF document state; used for internal tracking if needed.
    const [, setCurrentDocument] = React.useState<PdfJs.PdfDocument | null>(null);
    // Default scale state
    const [scale, setScale] = React.useState<number | SpecialZoomLevel>(1);
    // Dimensions for potential layout adjustments
    const [pdfWidth] = React.useState<number>(720);
    const [pdfHeight] = React.useState<number>(540);

    /* --------------------------- Event Handlers --------------------------- */

    /**
     * Handles the document load event.
     * Sets the current document and applies a PageFit zoom level shortly after load.
     *
     * @param {DocumentLoadEvent} event - The event containing the loaded PDF document.
     */
    const handleDocumentLoad = (event: DocumentLoadEvent): void => {
        setCurrentDocument(event.doc);

        // Allow a short delay before switching to PageFit zoom
        setTimeout(() => {
            setScale(SpecialZoomLevel.PageFit);
        }, 5);
    };

    /* --------------------------- Plugin Initialization --------------------------- */

    // Jump-to-page plugin instance
    const jumpToPagePluginInstance = jumpToPagePlugin();
    const { jumpToPage } = jumpToPagePluginInstance;


    // Initialize the default layout plugin with a custom toolbar and search configuration.
    const defaultLayoutPluginInstance = defaultLayoutPlugin({
        toolbarPlugin: {
            searchPlugin: {
                enableShortcuts: false,
                keyword: toolResultsContent || [],
            },
        },
    });

    // Extract toolbar methods and search instance from the default layout plugin.
    const { activateTab } = defaultLayoutPluginInstance;

    // Initialize highlight plugin with custom rendering for highlighted areas.
    const renderHighlights = (props: RenderHighlightsProps): JSX.Element => (
        <div>
            {highlightAreas
                ?.filter((area) => area.pageIndex === props.pageIndex)
                .map((area, idx) => (
                    <div
                        key={idx}
                        className="highlight-area"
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

    // Customize the page layout to capture page size changes.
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

    /* --------------------------- React Hooks --------------------------- */

    // Update search keywords when toolResultsContent changes.
    React.useEffect(() => {
        if (toolResultsContent) {
            activateTab(0);
        }
    }, [toolResultsContent, activateTab]);

    // Watch for changes in page jump parameters and trigger a jump.
    React.useEffect(() => {
        jumpToPage(pageJumpNumber);
    }, [pageJumpNumber, jumpTrigger, jumpToPage]);

    /* --------------------------- Render Component --------------------------- */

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
