export interface FlowchartNode {
  id: string;
  label: string;
  shape: "rectangle" | "rounded" | "stadium" | "subroutine" | "circle" | "diamond" | "database";
}

export interface FlowchartEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  style?: "arrow" | "line" | "dotted" | "thick";
}

export interface FlowchartGraph {
  direction: string;
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

export interface FlowNodeData {
  label: string;
  shape: "rectangle" | "rounded" | "stadium" | "subroutine" | "circle" | "diamond" | "database";
  borderWidth?: number;
  borderColor?: string;
  backgroundColor?: string;
  fontFamily?: string;
  fontSize?: number;
  fontColor?: string;
  paddingX?: number;
  paddingY?: number;
}
