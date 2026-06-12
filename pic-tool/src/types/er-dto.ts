export type ErDtoNodeKind = "entity" | "attribute" | "relationship";

export type ErDtoCardinality = "1" | "N" | "1..1" | "0..1" | "1..N" | "0..N" | string;

export type ErDtoNode = {
  id: string;
  kind: ErDtoNodeKind;
  label: string;
  entityId?: string;
};

export type ErDtoEdge = {
  id: string;
  source: string;
  target: string;
  cardinality?: ErDtoCardinality;
};

export type ErDtoGraph = {
  nodes: ErDtoNode[];
  edges: ErDtoEdge[];
  layout: Record<string, { x: number; y: number }>;
};
