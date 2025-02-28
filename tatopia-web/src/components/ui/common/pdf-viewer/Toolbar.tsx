import React, { useState } from 'react';
import {
    RenderZoomInProps,
    RenderZoomOutProps,
    RenderCurrentScaleProps,
} from '@react-pdf-viewer/zoom';
import {
    RenderGoToPageProps,
} from '@react-pdf-viewer/page-navigation';
import { ChevronLeft, ChevronRight, ZoomIn as ZoomInIcon, ZoomOut as ZoomOutIcon, File } from 'lucide-react';
import TruncatedTextWithTooltip from "./TruncatedTextWithTooltip"

const toolbarStyles = {
  toolbar: {
    display: 'flex',
    padding: '0.75rem 1rem',
    backgroundColor: '#ffffff',
    borderRadius: '0.75rem',
    alignItems: 'center',
    flexWrap: 'wrap' as const,
    // gap: '0.75rem',
    position: 'relative' as const,
    boxSizing: 'border-box' as const,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    // margin: '0.5rem',
  },
  group: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  pageGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    margin: '0 auto',
  },
  zoomGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    position: 'absolute' as const,
    left: '1rem',
  },
  documentNameGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    position: 'absolute' as const, 
    right: '1rem',
    maxWidth: '30%',
  },
  documentName: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#4b5563',
    overflow: 'hidden' as const,
    textOverflow: 'ellipsis' as const,
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.2s ease',
  },
  documentIconWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    padding: '0.375rem',
    borderRadius: '0.5rem',
    color: '#4b5563',
  },
  button: {
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '0.5rem',
    color: '#4b5563',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.5rem',
    transition: 'all 0.2s ease',
    minWidth: '2.5rem',
    height: '2.5rem',
  },
  buttonHover: {
    backgroundColor: '#f3f4f6',
    color: '#1f2937',
  },
  buttonActive: {
    backgroundColor: '#e5e7eb',
    color: '#111827',
  },
  buttonDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
  pageInput: {
    width: '2.5rem',
    height: '2.5rem',
    textAlign: 'center' as const,
    border: 'none',
    backgroundColor: '#f3f4f6',
    borderRadius: '0.5rem',
    padding: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    transition: 'all 0.2s ease',
    outline: 'none',
  },
  pageInputFocus: {
    backgroundColor: '#e5e7eb',
    boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.3)',
  },
  scale: {
    padding: '0 0.75rem',
    fontWeight: 600,
    color: '#4b5563',
    fontSize: '0.875rem',
  },
  divider: {
    height: '1.5rem',
    width: '1px',
    backgroundColor: '#e5e7eb',
    margin: '0 0.5rem',
  },
  pageLabel: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#6b7280',
  },
};

interface MinimalPDFToolbarProps {
  GoToPreviousPageSlot: React.FC<{
    children: (props: RenderGoToPageProps) => React.ReactNode;
  }>;
  GoToNextPageSlot: React.FC<{
    children: (props: RenderGoToPageProps) => React.ReactNode;
  }>;
  CurrentPageInputSlot: React.FC<{
    children: (props: {
      currentPage: number;
      onPageChange: (page: string) => void;
    }) => React.ReactNode;
  }>;
  CurrentPageLabelSlot: React.FC<{
    children: (props: { currentPage: number; numberOfPages: number }) => React.ReactNode;
  }>;
  ZoomOutSlot: React.FC<{
    children: (props: RenderZoomOutProps) => React.ReactNode;
  }>;
  CurrentScaleSlot: React.FC<{
    children: (props: RenderCurrentScaleProps) => React.ReactNode;
  }>;
  ZoomInSlot: React.FC<{
    children: (props: RenderZoomInProps) => React.ReactNode;
  }>;
  documentName?: string; // Add this new prop
}

const MinimalPDFToolbar: React.FC<MinimalPDFToolbarProps> = ({
  GoToPreviousPageSlot,
  GoToNextPageSlot,
  CurrentPageInputSlot,
  CurrentPageLabelSlot,
  ZoomOutSlot,
  CurrentScaleSlot,
  ZoomInSlot,
  documentName = "Untitled Document", // Default value
}) => {
  // Hover and active states for buttons
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [inputFocused, setInputFocused] = useState(false);

  const getButtonStyle = (buttonId: string, isDisabled: boolean = false) => {
    return {
      ...toolbarStyles.button,
      ...(hoveredButton === buttonId && !isDisabled ? toolbarStyles.buttonHover : {}),
      ...(activeButton === buttonId && !isDisabled ? toolbarStyles.buttonActive : {}),
      ...(isDisabled ? toolbarStyles.buttonDisabled : {}),
    };
  };

  // Function to truncate document name if it's too long
  const getTruncatedName = (name: string, maxLength: number = 30) => {
    if (name.length <= maxLength) return name;
    return `${name.substring(0, maxLength - 3)}...`;
  };

  return (
    <div style={toolbarStyles.toolbar}>
      {/* Zoom group - now on the left */}
      <div style={toolbarStyles.zoomGroup}>
        <ZoomOutSlot>
          {(props: RenderZoomOutProps) => (
            <button
              style={getButtonStyle('zoomOut', props.isDisabled)}
              disabled={props.isDisabled}
              onClick={() => {
                props.onClick();
                setActiveButton('zoomOut');
                setTimeout(() => setActiveButton(null), 200);
              }}
              onMouseEnter={() => setHoveredButton('zoomOut')}
              onMouseLeave={() => setHoveredButton(null)}
              title="Zoom out"
            >
              <ZoomOutIcon size={20} />
            </button>
          )}
        </ZoomOutSlot>

        <CurrentScaleSlot>
          {(props: RenderCurrentScaleProps) => (
            <span style={toolbarStyles.scale}>
              {`${Math.round(props.scale * 100)}%`}
            </span>
          )}
        </CurrentScaleSlot>

        <ZoomInSlot>
          {(props: RenderZoomInProps) => (
            <button
              style={getButtonStyle('zoomIn', props.isDisabled)}
              disabled={props.isDisabled}
              onClick={() => {
                props.onClick();
                setActiveButton('zoomIn');
                setTimeout(() => setActiveButton(null), 200);
              }}
              onMouseEnter={() => setHoveredButton('zoomIn')}
              onMouseLeave={() => setHoveredButton(null)}
              title="Zoom in"
            >
              <ZoomInIcon size={20} />
            </button>
          )}
        </ZoomInSlot>
      </div>

      {/* Previous/Next page group - centered */}
      <div style={toolbarStyles.pageGroup}>
        <GoToPreviousPageSlot>
          {(props: RenderGoToPageProps) => (
            <button
              style={getButtonStyle('prev', props.isDisabled)}
              disabled={props.isDisabled}
              onClick={() => {
                props.onClick();
                setActiveButton('prev');
                setTimeout(() => setActiveButton(null), 200);
              }}
              onMouseEnter={() => setHoveredButton('prev')}
              onMouseLeave={() => setHoveredButton(null)}
              title="Previous page"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </GoToPreviousPageSlot>

        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.375rem',
          backgroundColor: '#f9fafb',
          padding: '0.25rem 0.75rem',
          borderRadius: '0.5rem',
          width: '8rem'
        }}>
          <CurrentPageInputSlot>
            {(props) => (
              <input 
                style={{
                  ...toolbarStyles.pageInput,
                  ...(inputFocused ? toolbarStyles.pageInputFocus : {})
                }}
                type="text"
                value={props.currentPage}
                onChange={(e) => props.onPageChange(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
              />
            )}
          </CurrentPageInputSlot>

          <span style={toolbarStyles.pageLabel}>of</span>

          <CurrentPageLabelSlot>
            {({ currentPage, numberOfPages }) => (
              <span style={toolbarStyles.pageLabel}>{numberOfPages}</span>
            )}
          </CurrentPageLabelSlot>
        </div>

        <GoToNextPageSlot>
          {(props: RenderGoToPageProps) => (
            <button
              style={getButtonStyle('next', props.isDisabled)}
              disabled={props.isDisabled}
              onClick={() => {
                props.onClick();
                setActiveButton('next');
                setTimeout(() => setActiveButton(null), 200);
              }}
              onMouseEnter={() => setHoveredButton('next')}
              onMouseLeave={() => setHoveredButton(null)}
              title="Next page"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </GoToNextPageSlot>
      </div>

      {/* Document name group - on the right */}
      <div style={toolbarStyles.documentNameGroup} title={documentName}>
        <div style={toolbarStyles.documentIconWrapper}>
          <File size={16} />
        </div>
        <TruncatedTextWithTooltip 
          text={documentName}
          maxWidth={300}
          className="font-semibold"
        />
      </div>
    </div>
  );
};

export default MinimalPDFToolbar;
