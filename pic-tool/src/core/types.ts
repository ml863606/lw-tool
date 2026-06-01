export type NodeKind = "system" | "module" | "function";

export type ModuleTreeNode = {
  name: string;
  kind?: NodeKind;
  children?: ModuleTreeNode[];
};

export type GraphNode = {
  id: string;
  label: string;
  kind: NodeKind;
  level: number;
  width: number;
  height: number;
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
};

export type NodeStyleConfig = {
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  backgroundColor: string;
  fontSize: number;
  fontColor: string;
  fontFamily?: string;
  functionTextDirection: "top-to-bottom" | "right-to-left";
  layoutDirection: "TB" | "LR";
  functionWidth: number;
  functionGap: number;
  moduleGap: number;
  unifiedHeight: boolean;
  edgeWidth: number;
};

export const defaultNodeStyle: NodeStyleConfig = {
  borderColor: "#000000",
  borderWidth: 1,
  borderRadius: 0,
  backgroundColor: "#ffffff",
  fontSize: 22,
  fontColor: "#000000",
  fontFamily: "SimSun",
  functionTextDirection: "top-to-bottom",
  layoutDirection: "TB",
  functionWidth: 64,
  functionGap: 16,
  moduleGap: 30,
  unifiedHeight: true,
  edgeWidth: 1
};
