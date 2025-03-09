import React, { useState, useRef } from 'react';

interface TruncatedTextWithTooltipProps {
  text?: string;
  className?: string;
  maxWidth?: number;
  children?: React.ReactNode;
  trimUuid?: boolean; // New prop to control UUID trimming
}

const TruncatedTextWithTooltip: React.FC<TruncatedTextWithTooltipProps> = ({
  children,
  text = "",
  className = "",
  maxWidth = 200,
  trimUuid = false, // Default to false to maintain backward compatibility
}) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  
  // Position tooltip on mouse enter
  const handleMouseEnter = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      
      if (tooltipRef.current) {
        // Position the tooltip above the text
        tooltipRef.current.style.left = `${rect.left}px`;
        tooltipRef.current.style.top = `${rect.top - 8}px`;
        tooltipRef.current.style.transform = 'translateY(-100%)';
      }
    }
    setIsTooltipVisible(true);
  };

  const handleMouseLeave = () => {
    setIsTooltipVisible(false);
  };

  // Function to trim UUID parts from filenames
  const trimUuidFromFilename = (filename: string): string => {
    // Looking for patterns like: 
    // "filename.pptx_uuid_uuid.pdf" or "filename.pptx_uuid.pdf"
    
    // First, split by the last period to separate the final extension
    const lastDotIndex = filename.lastIndexOf('.');
    if (lastDotIndex === -1) return filename; // No extension found
    
    const extension = filename.substring(lastDotIndex);
    const nameWithoutExtension = filename.substring(0, lastDotIndex);
    
    // Find the first occurrence of "_" followed by a UUID pattern
    const uuidPatternIndex = nameWithoutExtension.search(/_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    
    if (uuidPatternIndex !== -1) {
      // Return everything before the UUID pattern, plus the final extension
      return nameWithoutExtension.substring(0, uuidPatternIndex) + extension;
    }
    
    return filename;
  };

  // Process the display text if trimUuid is enabled
  const displayText = trimUuid && typeof (children || text) === 'string' 
    ? trimUuidFromFilename(children as string || text) 
    : (children || text);

  // Apply the same trimming to tooltip text if trimUuid is enabled
  const rawText = text || (typeof children === 'string' ? children : '');
  const tooltipText = trimUuid && typeof rawText === 'string' 
    ? trimUuidFromFilename(rawText) 
    : rawText;

  return (
    <>
      <div
        ref={containerRef}
        className={className}
        style={{
          maxWidth: `${maxWidth}px`,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          position: 'relative',
          cursor: 'default',
          font: 'inherit',
          fontSize: '0.9rem'
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {displayText}
      </div>
      
      {isTooltipVisible && tooltipText && (
        <div
          ref={tooltipRef}
          style={{
            position: 'fixed',
            zIndex: 1000,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.8rem',
            maxWidth: '300px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
            pointerEvents: 'none',
            font: 'inherit'
          }}
        >
          {tooltipText}
        </div>
      )}
    </>
  );
};

export default TruncatedTextWithTooltip;
