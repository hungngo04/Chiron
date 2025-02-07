"use client";

import * as React from "react";
import {
  Button,
  DocumentLoadEvent,
  PdfJs,
  Position,
  PrimaryButton,
  Tooltip,
  Viewer,
  Worker,
} from "@react-pdf-viewer/core";

import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";

import type {
  ToolbarProps,
  ToolbarSlot,
  TransformToolbarSlot,
} from "@react-pdf-viewer/toolbar";

import {
  HighlightArea,
  highlightPlugin,
  MessageIcon,
  RenderHighlightContentProps,
  RenderHighlightTargetProps,
  RenderHighlightsProps,
} from "@react-pdf-viewer/highlight";

import { SearchIcon, searchPlugin } from "@react-pdf-viewer/search";

import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";

import SearchSidebar from "./APISearchSidebar";

// TODO: Determine whether notes are needed in chat between student and AI. If so, learn how to integrate it properly.
interface Note {
  id: number;
  content: string;
  highlightAreas: HighlightArea[];
  quote: string;
}

interface HighlightExampleProps {
  fileUrl: string;
  toolResultsContent: string[] | null;
}

const PDFViewer: React.FC<HighlightExampleProps> = ({
  fileUrl,
  toolResultsContent,
}) => {
  const [currentDoc, setCurrentDoc] = React.useState<PdfJs.PdfDocument | null>(
    null
  );
  const [message, setMessage] = React.useState("");

  const [notes, setNotes] = React.useState<Note[]>([]);
  const notesContainerRef = React.useRef<HTMLDivElement | null>(null);
  let noteId = notes.length;
  const noteEles: Map<number, HTMLElement> = new Map();

  const handleDocumentLoad = (e: DocumentLoadEvent) => {
    setCurrentDoc(e.doc);
    if (currentDoc && currentDoc !== e.doc) {
      // User opens new document
      setNotes([]);
    }
  };

  // NON-NOTES STUFF ================================================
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

  // Initialize searchPlugin with multiple keywords
  const searchPluginInstance = searchPlugin({
    keyword: toolResultsContent || [], // Pass array of keywords
  });

  // Initialize default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin({
    renderToolbar,
    sidebarTabs: () => [
      {
        content: sidebarNotes,
        icon: <MessageIcon />,
        title: "Notes",
      },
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
        title: "Search",
      },
    ],
  });

  // Default toolbar configs
  const { renderDefaultToolbar } =
    defaultLayoutPluginInstance.toolbarPluginInstance;
  const { activateTab } = defaultLayoutPluginInstance;

  // Update search keyords (AI Tool results)
  React.useEffect(() => {
    if (toolResultsContent) {
      console.log("Updating search keywords:", toolResultsContent);
      activateTab(1);
      searchPluginInstance.highlight(toolResultsContent); // Multi-keyword highlight
    }
  }, [toolResultsContent]);

  // NOTES STUFF ================================================
  // This renders the add a note tooltip after selecting text
  const renderHighlightTarget = (props: RenderHighlightTargetProps) => (
    <div
      style={{
        background: "#eee",
        display: "flex",
        position: "absolute",
        left: props.selectionRegion.left,
        top: props.selectionRegion.top + props.selectionRegion.height,
        transform: "translate(0, 8px)",
        zIndex: 1,
      }}
    >
      <Tooltip
        position={Position.TopCenter}
        target={
          <Button onClick={props.toggle}>
            <MessageIcon />
          </Button>
        }
        content={() => <div style={{ width: "100px" }}>Add a note</div>}
        offset={{ left: 0, top: -8 }}
      />
    </div>
  );

  // This renders the selected/highlighted texts before doing something with the selected text
  const renderHighlightContent = (props: RenderHighlightContentProps) => {
    const addNote = () => {
      if (message !== "") {
        const note: Note = {
          id: ++noteId,
          content: message,
          highlightAreas: props.highlightAreas,
          quote: props.selectedText,
        };
        setNotes(notes.concat([note]));
        props.cancel();
      }
    };

    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid rgba(0, 0, 0, .3)",
          borderRadius: "2px",
          padding: "8px",
          position: "absolute",
          left: props.selectionRegion.left,
          top: props.selectionRegion.top + props.selectionRegion.height,
          zIndex: 1,
        }}
      >
        <div>
          <textarea
            rows={3}
            style={{
              border: "1px solid rgba(0, 0, 0, .3)",
            }}
            onChange={(e) => setMessage(e.target.value)}
          ></textarea>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "8px",
          }}
        >
          <div style={{ marginRight: "8px" }}>
            <PrimaryButton onClick={addNote}>Add</PrimaryButton>
          </div>
          <Button onClick={props.cancel}>Cancel</Button>
        </div>
      </div>
    );
  };

  // Function that jumps to note
  const jumpToNote = (note: Note) => {
    activateTab(1);
    const notesContainer = notesContainerRef.current;
    const noteElement = noteEles.get(note.id);

    if (noteElement && notesContainer) {
      notesContainer.scrollTop = noteElement.getBoundingClientRect().top;
    }
  };

  // Renders the highlights for notes
  const renderHighlights = (props: RenderHighlightsProps) => (
    <div>
      {notes.map((note) => (
        <React.Fragment key={note.id}>
          {note.highlightAreas
            .filter((area) => area.pageIndex === props.pageIndex)
            .map((area, idx) => (
              <div
                key={idx}
                style={Object.assign(
                  {},
                  {
                    background: "blue",
                    opacity: 0.4,
                  },
                  props.getCssProperties(area, props.rotation)
                )}
                onClick={() => jumpToNote(note)}
              />
            ))}
        </React.Fragment>
      ))}
    </div>
  );

  // Highlight (with Notes) Plugin Stuff
  const highlightPluginInstance = highlightPlugin({
    renderHighlightTarget,
    renderHighlightContent,
    renderHighlights,
  });

  const { jumpToHighlightArea } = highlightPluginInstance;

  React.useEffect(() => {
    return () => {
      noteEles.clear();
    };
  }, []);

  const sidebarNotes = (
    <div
      ref={notesContainerRef}
      style={{
        overflow: "auto",
        width: "100%",
      }}
    >
      {notes.length === 0 && (
        <div style={{ textAlign: "center" }}>There is no note</div>
      )}
      {notes.map((note) => {
        return (
          <div
            key={note.id}
            style={{
              borderBottom: "1px solid rgba(0, 0, 0, .3)",
              cursor: "pointer",
              padding: "8px",
            }}
            onClick={() => jumpToHighlightArea(note.highlightAreas[0])}
            ref={(ref): void => {
              noteEles.set(note.id, ref as HTMLElement);
            }}
          >
            <blockquote
              style={{
                borderLeft: "2px solid rgba(0, 0, 0, 0.2)",
                fontSize: ".75rem",
                lineHeight: 1.5,
                margin: "0 0 8px 0",
                paddingLeft: "8px",
                textAlign: "justify",
              }}
            >
              {note.quote}
            </blockquote>
            {note.content}
          </div>
        );
      })}
    </div>
  );

  return (
    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
      <div
        style={{
          border: "1px solid rgba(0, 0, 0, 0.3)",
          height: "750px",
          width: "1000px",
        }}
      >
        <Viewer
          fileUrl={fileUrl}
          plugins={[
            highlightPluginInstance,
            searchPluginInstance,
            defaultLayoutPluginInstance,
          ]}
          onDocumentLoad={handleDocumentLoad}
        />
      </div>
    </Worker>
  );
};

export default PDFViewer;
