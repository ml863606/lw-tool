import ELK from "elkjs/lib/elk.bundled.js";
import { Edge, Node, Position } from "reactflow";
import { GraphEdge, GraphNode, NodeKind, NodeStyleConfig } from "./types";

type NodeData = {
  label: string;
  level: number;
  kind: NodeKind;
};

type ElkLayoutNode = {
  id: string;
  x?: number;
  y?: number;
};

type ElkLayoutResult = {
  children?: ElkLayoutNode[];
};

const elk = new ELK();

export const buildLayout = async (
  nodes: GraphNode[],
  edges: GraphEdge[],
  nodeStyle: NodeStyleConfig
): Promise<{ nodes: Node<NodeData>[]; edges: Edge[] }> => {
  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.layered.spacing.nodeNodeBetweenLayers": String(nodeStyle.functionGap * 1.5),
      "elk.spacing.nodeNode": String(nodeStyle.functionGap),
      "elk.edgeRouting": "ORTHOGONAL"
    },
    children: nodes.map((node) => ({
      id: node.id,
      width: node.width,
      height: node.height
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target]
    }))
  };

  const result = (await elk.layout(elkGraph)) as ElkLayoutResult;

  const layoutedNodes: Node<NodeData>[] = nodes.map((node) => {
    const target = result.children?.find((item: ElkLayoutNode) => item.id === node.id);
    const isFunction = node.kind === "function";
    const isTopToBottom = nodeStyle.functionTextDirection === "top-to-bottom";

    return {
      id: node.id,
      type: "default",
      data: {
        label: node.label,
        level: node.level,
        kind: node.kind
      },
      position: {
        x: target?.x ?? 0,
        y: target?.y ?? 0
      },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      style: {
        width: node.width,
        height: node.height,
        border: `${nodeStyle.borderWidth}px solid ${nodeStyle.borderColor}`,
        borderRadius: nodeStyle.borderRadius,
        background: nodeStyle.backgroundColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: nodeStyle.fontSize,
        color: nodeStyle.fontColor,
        fontFamily: nodeStyle.fontFamily,
        writingMode: isFunction ? (isTopToBottom ? "vertical-rl" : "vertical-lr") : "horizontal-tb",
        textOrientation: isFunction ? "upright" : "mixed",
        letterSpacing: isFunction ? "2px" : undefined,
        whiteSpace: isFunction ? "normal" : "nowrap",
        lineHeight: 1.2,
        boxSizing: "border-box"
      }
    };
  });

  const layoutedEdges: Edge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: "step",
    animated: false,
    style: {
      stroke: "#111827",
      strokeWidth: 2
    }
  }));

  return { nodes: layoutedNodes, edges: layoutedEdges };
};
