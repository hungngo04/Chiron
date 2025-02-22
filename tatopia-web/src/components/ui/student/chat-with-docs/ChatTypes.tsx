// src/components/ui/student/chat-with-docs/ChatTypes.ts

export interface Prov {
  page_no: number;
  bbox: {
    l: number;
    t: number;
    r: number;
    b: number;
    coord_origin: string;
  };
  charspan: [number, number];
}

export interface DocItem {
  self_ref: string;
  parent: any;
  children: any[];
  content_layer: string;
  label: string;
  prov: Prov[];
}

export interface DlMeta {
  schema_name: string;
  version: string;
  doc_items: DocItem[];
  headings: string[];
  origin: {
    mimetype: string;
    binary_hash: number;
    filename: string;
  };
}

export interface Bbox {
  l: number;
  t: number;
  r: number;
  b: number;
  coord_origin: string;
}

export interface PageBbox {
  page_number: number;
  bbox: Bbox;
}

export interface ToolResult {
  content: string;
  metadata: {
    source: string;
    dl_meta: DlMeta;
    _id: string;
    _collection_name: string;
  };
}

export interface SourceMapEntry {
  page_number: number;
  document_name: string;
  metadata: ToolResult["metadata"];
}

export interface ChatMessage {
  id: number;
  role: "ai" | "student";
  name: string;
  time: string;
  text: string;
}

export interface ChatResponse {
  response: string;
  agent_name: string;
  tool_results?: ToolResult[][];
}
