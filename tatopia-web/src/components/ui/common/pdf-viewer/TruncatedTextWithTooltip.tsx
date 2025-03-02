import React, { useState, useRef } from 'react';

interface TruncatedTextWithTooltipProps {
  text?: string;
  className?: string;
  maxWidth?: number;
  children?: React.ReactNode;
}

const TruncatedTextWithTooltip: React.FC<TruncatedTextWithTooltipProps> = ({
  children,
  text = "",
  className = "",
  maxWidth = 200,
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
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children || text}
      </div>
      
      {isTooltipVisible && (
        <div
          ref={tooltipRef}
          style={{
            position: 'fixed',
            zIndex: 1000,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '14px',
            maxWidth: '300px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
            pointerEvents: 'none',
          }}
        >
          {text}
        </div>
      )}
    </>
  );
};

export default TruncatedTextWithTooltip;
