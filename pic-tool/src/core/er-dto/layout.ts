import ELK from "elkjs/lib/elk.bundled.js";
import { ErDtoGraph, ErDtoNodeKind } from "../../types/er-dto";

type ElkLayoutNode = {
  id: string;
  x?: number;
  y?: number;
};

type ElkLayoutResult = {
  children?: ElkLayoutNode[];
};

const elk = new ELK();

export type ErDtoLayoutOptions = {
  fontSize?: number;
  borderWidth?: number;
};

const DEFAULT_FONT_SIZE = 12;
const DEFAULT_BORDER_WIDTH = 1;
const LINE_HEIGHT_RATIO = 1.25;

const getTextWidth = (label: string, fontSize: number): number => {
  const lines = label.split(/\r?\n/);
  return Math.max(
    ...lines.map((line) =>
      Array.from(line).reduce((width, char) => {
        return width + (/[\u4e00-\u9fff]/.test(char) ? fontSize : fontSize * 0.55);
      }, 0)
    ),
    0
  );
};

const getTextHeight = (label: string, fontSize: number): number => {
  const lineCount = Math.max(1, label.split(/\r?\n/).length);
  return lineCount * fontSize * LINE_HEIGHT_RATIO;
};

export const getErDtoNodeSize = (
  kind: ErDtoNodeKind,
  label = "",
  options: ErDtoLayoutOptions = {}
): { width: number; height: number } => {
  const fontSize = options.fontSize ?? DEFAULT_FONT_SIZE;
  const borderWidth = options.borderWidth ?? DEFAULT_BORDER_WIDTH;
  const textWidth = getTextWidth(label, fontSize);
  const textHeight = getTextHeight(label, fontSize);

  if (kind === "entity") {
    return {
      width: Math.ceil(Math.max(38, textWidth + 16 + borderWidth * 2)),
      height: Math.ceil(Math.max(28, textHeight + 8 + borderWidth * 2))
    };
  }

  if (kind === "relationship") {
    return {
      width: Math.ceil(Math.max(72, textWidth / 0.72 + 20 + borderWidth * 2)),
      height: Math.ceil(Math.max(54, textHeight / 0.72 + 20 + borderWidth * 2))
    };
  }

  return {
    width: Math.ceil(Math.max(56, textWidth + 28 + borderWidth * 2)),
    height: Math.ceil(Math.max(32, textHeight + 16 + borderWidth * 2))
  };
};

export const layoutErDtoGraph = async (
  graph: ErDtoGraph,
  options: ErDtoLayoutOptions = {}
): Promise<ErDtoGraph> => {
  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.spacing.nodeNode": "80",
      "elk.layered.spacing.nodeNodeBetweenLayers": "120",
      "elk.edgeRouting": "ORTHOGONAL"
    },
    children: graph.nodes.map((node) => ({
      id: node.id,
      ...getErDtoNodeSize(node.kind, node.label, options)
    })),
    edges: graph.edges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target]
    }))
  };

  const result = (await elk.layout(elkGraph)) as ElkLayoutResult;
  const layout = { ...graph.layout };

  graph.nodes.forEach((node) => {
    const target = result.children?.find((item) => item.id === node.id);
    layout[node.id] = {
      x: target?.x ?? graph.layout[node.id]?.x ?? 0,
      y: target?.y ?? graph.layout[node.id]?.y ?? 0
    };
  });

  return {
    ...graph,
    layout
  };
};
