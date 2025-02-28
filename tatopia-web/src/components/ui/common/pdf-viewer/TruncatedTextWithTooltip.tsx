import React, { useState, useRef } from 'react';

/**
 * A component that truncates text and shows a tooltip on hover
 * @param {Object} props
 * @param {string} props.text - The full text to display
 * @param {string} props.className - Optional CSS class for the container
 * @param {number} props.maxWidth - Optional max width in pixels for the text container
 * @param {React.ReactNode} props.children - Optional children to render instead of text
 */
const TruncatedTextWithTooltip = ({ 
  text, 
  className = "", 
  maxWidth = 200,
  children
}) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const containerRef = useRef(null);
  const tooltipRef = useRef(null);
  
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
            pointerEvents: 'none', // Allows mouse events to pass through
          }}
        >
          {text}
        </div>
      )}
    </>
  );
};

export default TruncatedTextWithTooltip;