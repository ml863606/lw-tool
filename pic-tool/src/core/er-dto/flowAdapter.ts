import { Edge, Node, Position } from "reactflow";
import { ErDtoGraph, ErDtoNodeKind } from "../../types/er-dto";
import { ErDtoLayoutOptions, getErDtoNodeSize } from "./layout";

export type ErDtoNodeData = {
  label: string;
  kind: ErDtoNodeKind;
  fontFamily?: string;
  fontSize?: number;
  borderWidth?: number;
  editing?: boolean;
  onStartEdit?: (nodeId: string) => void;
  onCommitEdit?: (nodeId: string, label: string) => void;
};

export type ErDtoFlowOptions = ErDtoLayoutOptions & {
  fontFamily?: string;
  edgeWidth?: number;
};

const getNodeType = (kind: ErDtoNodeKind): string => `erDto${kind[0].toUpperCase()}${kind.slice(1)}`;

type HandleSide = "left" | "right" | "top" | "bottom";

const getOppositeSide = (side: HandleSide): HandleSide => {
  if (side === "left") {
    return "right";
  }

  if (side === "right") {
    return "left";
  }

  return side === "top" ? "bottom" : "top";
};

const getHandleSideBetweenNodes = (
  source: Node<ErDtoNodeData>,
  target: Node<ErDtoNodeData>
): HandleSide => {
  const sourceWidth = Number(source.style?.width) || 0;
  const sourceHeight = Number(source.style?.height) || 0;
  const targetWidth = Number(target.style?.width) || 0;
  const targetHeight = Number(target.style?.height) || 0;
  const sourceCenterX = source.position.x + sourceWidth / 2;
  const sourceCenterY = source.position.y + sourceHeight / 2;
  const targetCenterX = target.position.x + targetWidth / 2;
  const targetCenterY = target.position.y + targetHeight / 2;
  const deltaX = targetCenterX - sourceCenterX;
  const deltaY = targetCenterY - sourceCenterY;

  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX >= 0 ? "right" : "left";
  }

  return deltaY >= 0 ? "bottom" : "top";
};

export const updateErDtoEdgeHandles = (
  edges: Edge[],
  nodes: Node<ErDtoNodeData>[]
): Edge[] => {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  return edges.map((edge) => {
    const source = nodeById.get(edge.source);
    const target = nodeById.get(edge.target);
    const sourceSide = source && target ? getHandleSideBetweenNodes(source, target) : "right";
    const targetSide = getOppositeSide(sourceSide);

    return {
      ...edge,
      sourceHandle: `source-${sourceSide}`,
      targetHandle: `target-${targetSide}`
    };
  });
};

export const erDtoToFlow = (graph: ErDtoGraph, options: ErDtoFlowOptions = {}): { nodes: Node<ErDtoNodeData>[]; edges: Edge[] } => {
  const nodes: Node<ErDtoNodeData>[] = graph.nodes.map((node) => {
    const size = getErDtoNodeSize(node.kind, node.label, options);

    return {
      id: node.id,
      type: getNodeType(node.kind),
      position: graph.layout[node.id] ?? { x: 0, y: 0 },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      data: {
        label: node.label,
        kind: node.kind,
        fontFamily: options.fontFamily,
        fontSize: options.fontSize,
        borderWidth: options.borderWidth
      },
      style: size
    };
  });

  const edges: Edge[] = graph.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: "straight",
    label: edge.cardinality,
    labelStyle: {
      fill: "#111827",
      fontFamily: options.fontFamily,
      fontSize: options.fontSize ?? 12,
      fontWeight: 600
    },
    style: {
      stroke: "#111827",
      strokeWidth: options.edgeWidth ?? 1
    }
  }));

  return { nodes, edges: updateErDtoEdgeHandles(edges, nodes) };
};

export const updateErDtoLabel = (graph: ErDtoGraph, nodeId: string, label: string): ErDtoGraph => ({
  ...graph,
  nodes: graph.nodes.map((node) => (node.id === nodeId ? { ...node, label } : node))
});

export const updateErDtoLayout = (
  graph: ErDtoGraph,
  nodes: Array<Pick<Node, "id" | "position">>
): ErDtoGraph => ({
  ...graph,
  layout: nodes.reduce<Record<string, { x: number; y: number }>>(
    (layout, node) => ({
      ...layout,
      [node.id]: node.position
    }),
    { ...graph.layout }
  )
});
