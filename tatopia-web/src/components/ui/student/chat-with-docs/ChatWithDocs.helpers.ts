import { ToolResult, PageBbox } from "./ChatTypes";

export function parseToolResultsContent(content: string): string[] {
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      return parsed.flatMap((entry) => {
        let text: string;
        try {
          text = JSON.parse(entry);
        } catch {
          text = entry;
        }
        return text.split("\n").map((line) => line.trim()).filter((line) => line);
      });
    }
  } catch {
    // If JSON parsing fails, treat content as plain text.
  }
  return content.split("\n").map((line) => line.trim()).filter((line) => line);
}

/**
 * Extract a mapping from a list of tool results.
 * The mapping key is a 1-based index and the value includes:
 * - a representative page number (from the first doc_item’s first prov),
 * - the document name,
 * - and all the metadata.
 */
// export function extractPageBboxes(toolResults: ToolResult[]): PageBbox[] {
//   return toolResults.reduce((acc: PageBbox[], item) => {
//     const firstDocItem = item.metadata.dl_meta.doc_items?.[0];
//     const firstProv = firstDocItem?.prov?.[0];
//     if (firstProv) {
//       const pageNumber = firstProv.page_no || 1;
//       const bbox = firstProv.bbox;
//       if (bbox) {
//         acc.push({ page_number: pageNumber, bbox });
//       }
//     }
//     return acc;
//   }, []);
// }

export function extractPageBboxes(toolResults: ToolResult[]): PageBbox[] {
  return toolResults.reduce((acc: PageBbox[], item) => {
    const docItems = item.metadata.dl_meta.doc_items;
    const sourceDoc = item.metadata.source;
    if (docItems && Array.isArray(docItems)) {
      for (const docItem of docItems) {
        const prov = docItem?.prov?.[0];
        if (prov) {
          const pageNumber = prov.page_no || 1;
          const bbox = prov.bbox;
          if (bbox) {
            acc.push({ page_number: pageNumber, bbox, sourceDoc });
          }
        }
      }
    }
    return acc;
  }, []);
}
