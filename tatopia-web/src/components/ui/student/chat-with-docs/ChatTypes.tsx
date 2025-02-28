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
  parent: unknown;
  children: unknown[];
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
  sourceDoc: string;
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
  toolResults?: ToolResult[][] | null;
  sourceMap?: Map<number, number>;
}

export interface BackendChatMessage {
  role: string;
  text: string;
  tool_call_res: string | null;
  agent_name: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ChatResponse {
  response: string;
  agent_name: string;
  tool_results?: ToolResult[][];
}

export interface ClassType {
  class_id: string;
  class_name: string;
  description: string;
  prof_id: string;
  students: string[];
  materials: string[];
}
