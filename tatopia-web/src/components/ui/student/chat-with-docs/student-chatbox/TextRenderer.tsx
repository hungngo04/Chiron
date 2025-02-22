// Inside ChatBox.tsx (above or below the ChatBox component)
import React from "react";

const TextRenderer: React.FC<{ children: string }> = ({ children }) => {
  const text = children as string;
  // This regex finds "[Source 1]" or "[Source 1, 2]" etc.
  const regex = /\[Source\s+(\d+(?:,\s*\d+)*)\]/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add the text before the match.
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    // Extract the source numbers (could be one or more, comma-separated)
    const sources = match[1].split(",").map((s) => s.trim());

    // Replace each source number with a clickable button.
    sources.forEach((source, idx) => {
      parts.push(
        <button
          key={`source-${match.index}-${idx}`}
          onClick={() =>
            window.open(`https://example.com/source/${source}`, "_blank")
          }
          className="source-button"
        >
          [Source {source}]
        </button>
      );
    });
    lastIndex = regex.lastIndex;
  }

  // Append any remaining text after the last match.
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <>{parts}</>;
};
