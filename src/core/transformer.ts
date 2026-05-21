import { GraphEdge, GraphNode, ModuleTreeNode, NodeKind, NodeStyleConfig } from "./types";

const calcNodeSize = (
  label: string,
  kind: NodeKind,
  level: number,
  style: NodeStyleConfig,
  fixedFunctionHeight?: number
): Pick<GraphNode, "width" | "height"> => {
  if (style.layoutDirection === "LR") {
    // Left-to-Right tree
    if (level === 0) {
      // Root node is a vertical rectangle
      const width = style.functionWidth;
      const height = Math.max(160, label.length * 28 + 48);
      return { width, height };
    } else {
      // All other nodes are horizontal rectangles
      const minWidth = 120;
      const width = Math.max(minWidth, label.length * 24 + 48);
      const height = 54;
      return { width, height };
    }
  } else {
    // Top-to-Bottom tree (Original)
    if (kind === "function") {
      const width = style.functionWidth;
      const height = fixedFunctionHeight ?? Math.max(120, label.length * 28);
      return { width, height };
    }

    const minWidth = 120;
    const width = Math.max(minWidth, label.length * 24 + 48);
    const height = 54;

    return { width, height };
  }
};

export const treeToGraph = (
  root: ModuleTreeNode,
  style: NodeStyleConfig
): { nodes: GraphNode[]; edges: GraphEdge[] } => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  let idSeed = 0;

  let fixedFunctionHeight: number | undefined;
  if (style.unifiedHeight && style.layoutDirection === "TB") {
    let maxHeight = 120;
    const findMaxHeight = (node: ModuleTreeNode, level: number) => {
      const kind = inferKind(node, level);
      if (kind === "function") {
        maxHeight = Math.max(maxHeight, node.name.length * 28);
      }
      for (const child of node.children ?? []) {
        findMaxHeight(child, level + 1);
      }
    };
    findMaxHeight(root, 0);
    fixedFunctionHeight = maxHeight;
  }

  function inferKind(node: ModuleTreeNode, level: number): NodeKind {
    if (node.kind) {
      return node.kind as NodeKind;
    }
    if (level === 0) return "system";
    if (node.children && node.children.length > 0) return "module";
    return "function";
  }

  const walk = (node: ModuleTreeNode, level: number, parentId?: string): string => {
    idSeed += 1;
    const id = `n-${idSeed}`;
    const kind = inferKind(node, level);
    const size = calcNodeSize(node.name, kind, level, style, fixedFunctionHeight);

    nodes.push({
      id,
      label: node.name,
      kind,
      level,
      width: size.width,
      height: size.height
    });

    if (parentId) {
      edges.push({
        id: `e-${parentId}-${id}`,
        source: parentId,
        target: id
      });
    }

    for (const child of node.children ?? []) {
      walk(child, level + 1, id);
    }

    return id;
  };

  walk(root, 0);

  return { nodes, edges };
};
