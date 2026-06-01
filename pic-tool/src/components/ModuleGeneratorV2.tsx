import { useState, useCallback, useEffect } from "react";
import { Node, Edge, OnNodesChange, NodeChange, applyNodeChanges, Position } from "reactflow";
import ELK from "elkjs/lib/elk.bundled.js";
import { toPng } from "html-to-image";
import { Toolbar } from "./Toolbar";
import { InputPanel } from "./InputPanel";
import { DiagramCanvas } from "./DiagramCanvas";
import { parseModuleTree } from "../core/parser";
import { defaultNodeStyle, NodeKind, NodeStyleConfig, ModuleTreeNode, GraphNode, GraphEdge } from "../core/types";
import { exportToVisio } from "../core/visio-exporter";

const elk = new ELK();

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

type TreeLayoutNode = {
  id: string;
  width: number;
  height: number;
  level: number;
  subtreeWidth: number;
  children: TreeLayoutNode[];
};

const defaultJson = JSON.stringify({
  "sys_name": "XXXXXXXXX系统",
  "platform": [
    {
      "name": "管理员",
      "module": [
        {
          "name": "管理员模块1",
          "sub": [
            "管理员功能功能1",
            "管理员功能功能2",
            "管理员功能功能3",
            "管理员功能功能4"
          ]
        },
        {
          "name": "管理员模块2",
          "sub": [
            "管理员功能功能21",
            "管理员功能功能22",
            "管理员功能功能23",
            "管理员功能功能24"
          ]
        }
      ]
    },
    {
      "name": "用户",
      "module": [
        {
          "name": "用户模块1",
          "sub": [
            "用户功能功能1",
            "用户功能功能2",
            "用户功能功能3",
            "用户功能功能4"
          ]
        },
        {
          "name": "用户模块2",
          "sub": [
            "用户功能功能21",
            "用户功能功能22",
            "用户功能功能23",
            "用户功能功能24"
          ]
        }
      ]
    }
  ]
}, null, 2);

const calcNodeSizeCompact = (
  label: string,
  kind: NodeKind,
  level: number,
  style: NodeStyleConfig,
  fixedFunctionHeight?: number
): { width: number; height: number } => {
  const fontSize = style.fontSize - 4; // Smaller font size for compact mode
  if (kind === "function") {
    // Level 3 is vertical rectangle standing upright, width adapts to fontSize
    const width = fontSize + 12; // Exactly enough room for one column of characters
    const height = fixedFunctionHeight ?? Math.max(100, label.length * (fontSize + 6) + 16);
    return { width, height };
  }
  if (kind === "module" && level > 0) {
    // Level 2 is compressed horizontal rectangle
    const width = Math.max(80, label.length * (fontSize + 2) + 20);
    const height = 40;
    return { width, height };
  }
  // Level 1 is horizontal rectangle
  const width = Math.max(110, label.length * (fontSize + 4) + 32);
  const height = 46;
  return { width, height };
};

const treeToGraphCompact = (
  root: ModuleTreeNode,
  style: NodeStyleConfig
): { nodes: GraphNode[]; edges: GraphEdge[] } => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  let idSeed = 0;

  function inferKind(node: ModuleTreeNode, level: number): NodeKind {
    if (node.kind) {
      return node.kind as NodeKind;
    }
    if (level === 0) return "system";
    if (node.children && node.children.length > 0) return "module";
    return "function";
  }

  const fontSize = style.fontSize - 4;
  let fixedFunctionHeight: number | undefined;
  if (style.unifiedHeight) {
    let maxHeight = 100;
    const findMaxHeight = (node: ModuleTreeNode, level: number) => {
      const kind = inferKind(node, level);
      if (kind === "function") {
        maxHeight = Math.max(maxHeight, node.name.length * (fontSize + 6) + 16);
      }
      for (const child of node.children ?? []) {
        findMaxHeight(child, level + 1);
      }
    };
    findMaxHeight(root, 0);
    fixedFunctionHeight = maxHeight;
  }

  const walk = (node: ModuleTreeNode, level: number, parentId?: string): string => {
    idSeed += 1;
    const id = `n-${idSeed}`;
    const kind = inferKind(node, level);
    const size = calcNodeSizeCompact(node.name, kind, level, style, fixedFunctionHeight);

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

const buildLayoutCompact = async (
  nodes: GraphNode[],
  edges: GraphEdge[],
  nodeStyle: NodeStyleConfig
): Promise<{ nodes: Node<NodeData>[]; edges: Edge[] }> => {
  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": nodeStyle.layoutDirection === "LR" ? "RIGHT" : "DOWN",
      "elk.layered.spacing.nodeNodeBetweenLayers": "80", // Maintain stable 80px vertical layer gap
      "elk.spacing.nodeNode": String(nodeStyle.functionGap),
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.considerModelOrder.strategy": "PREFER_NODES",
      "elk.layered.crossingMinimization.forceNodeModelOrder": "true"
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
  const fontSize = nodeStyle.fontSize - 4;

  const layoutedNodes: Node<NodeData>[] = nodes.map((node) => {
    const target = result.children?.find((item: ElkLayoutNode) => item.id === node.id);
    const isFunction = node.kind === "function";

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
      sourcePosition: nodeStyle.layoutDirection === "LR" ? Position.Right : Position.Bottom,
      targetPosition: nodeStyle.layoutDirection === "LR" ? Position.Left : Position.Top,
      style: {
        width: node.width,
        height: node.height,
        border: `${nodeStyle.borderWidth}px solid ${nodeStyle.borderColor}`,
        borderRadius: nodeStyle.borderRadius,
        background: nodeStyle.backgroundColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize,
        color: nodeStyle.fontColor,
        fontFamily: nodeStyle.fontFamily,
        writingMode: isFunction ? "vertical-rl" : "horizontal-tb",
        textOrientation: isFunction ? "upright" : "mixed",
        letterSpacing: isFunction ? "1px" : undefined,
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
    style: {
      stroke: "#000000",
      strokeWidth: nodeStyle.edgeWidth ?? 1
    }
  }));

  return { nodes: layoutedNodes, edges: layoutedEdges };
};

const runLayoutWithGaps = (
  currentNodes: Node<NodeData>[],
  currentEdges: Edge[],
  gaps: { layerGapY: number; rootGapX: number; columnGapX: number },
  getGapForLevel: (level: number) => number
): Node<NodeData>[] => {
  const nodeById = new Map(currentNodes.map((node) => [node.id, node]));
  const childrenById = new Map<string, string[]>();
  const inDegreeById = new Map<string, number>();
  const levelHeights = new Map<number, number>();

  for (const node of currentNodes) {
    childrenById.set(node.id, []);
    inDegreeById.set(node.id, 0);
  }

  for (const edge of currentEdges) {
    const children = childrenById.get(edge.source);
    if (!children) continue;
    children.push(edge.target);
    inDegreeById.set(edge.target, (inDegreeById.get(edge.target) ?? 0) + 1);
  }

  const nodeIndexMap = new Map(currentNodes.map((node, idx) => [node.id, idx]));

  for (const children of childrenById.values()) {
    children.sort((a, b) => (nodeIndexMap.get(a) ?? 0) - (nodeIndexMap.get(b) ?? 0));
  }

  // Keep the children order exactly as defined in currentEdges (which matches JSON order)
  const rootIds = currentNodes
    .filter((node) => (inDegreeById.get(node.id) ?? 0) === 0)
    .sort((a, b) => (nodeIndexMap.get(a.id) ?? 0) - (nodeIndexMap.get(b.id) ?? 0))
    .map((node) => node.id);

  if (!rootIds.length) return currentNodes;

  const visited = new Set<string>();

  const buildTree = (nodeId: string, level: number): TreeLayoutNode => {
    const current = nodeById.get(nodeId);
    if (!current) {
      return { id: nodeId, width: 80, height: 40, level, subtreeWidth: 80, children: [] };
    }

    visited.add(nodeId);
    const childIds = (childrenById.get(nodeId) ?? []).filter((childId) => !visited.has(childId));
    const children = childIds.map((childId) => buildTree(childId, level + 1));
    const width = Number(current.style?.width ?? 80);
    const height = Number(current.style?.height ?? 40);

    const currentGap = getGapForLevel(level);
    const childrenWidth =
      children.reduce((sum, child) => sum + child.subtreeWidth, 0) +
      Math.max(0, children.length - 1) * currentGap;
    const subtreeWidth = Math.max(width, childrenWidth);

    levelHeights.set(level, Math.max(levelHeights.get(level) ?? 0, height));

    return { id: nodeId, width, height, level, subtreeWidth, children };
  };

  const rootTrees = rootIds.map((rootId) => buildTree(rootId, 0));
  const yByLevel = new Map<number, number>();
  let currentY = 40; // CANVAS_PADDING_Y
  const maxLevel = Math.max(...Array.from(levelHeights.keys()));

  for (let level = 0; level <= maxLevel; level += 1) {
    yByLevel.set(level, currentY);
    currentY += (levelHeights.get(level) ?? 40) + gaps.layerGapY;
  }

  const positionById = new Map<string, { x: number; y: number }>();

  const placeTree = (tree: TreeLayoutNode, leftX: number) => {
    const nodeX = leftX + (tree.subtreeWidth - tree.width) / 2;
    const nodeY = yByLevel.get(tree.level) ?? 40;
    positionById.set(tree.id, { x: nodeX, y: nodeY });

    const currentGap = getGapForLevel(tree.level);
    const childrenWidth =
      tree.children.reduce((sum, child) => sum + child.subtreeWidth, 0) +
      Math.max(0, tree.children.length - 1) * currentGap;
    let childX = leftX + (tree.subtreeWidth - childrenWidth) / 2;

    for (const child of tree.children) {
      placeTree(child, childX);
      childX += child.subtreeWidth + currentGap;
    }
  };

  let rootX = 40; // CANVAS_PADDING_X
  for (const root of rootTrees) {
    placeTree(root, rootX);
    rootX += root.subtreeWidth + gaps.rootGapX + gaps.columnGapX;
  }

  return currentNodes.map((node) => {
    const target = positionById.get(node.id);
    if (!target) return node;
    return {
      ...node,
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      position: { x: target.x, y: target.y }
    };
  });
};

const compactLayout = (
  currentNodes: Node<NodeData>[],
  currentEdges: Edge[]
): Node<NodeData>[] => {
  return runLayoutWithGaps(
    currentNodes,
    currentEdges,
    {
      layerGapY: 80,
      rootGapX: 40,
      columnGapX: 40
    },
    () => 16
  );
};

const beautifyLayout = (
  currentNodes: Node<NodeData>[],
  currentEdges: Edge[],
  style: NodeStyleConfig
): Node<NodeData>[] => {
  return runLayoutWithGaps(
    currentNodes,
    currentEdges,
    {
      layerGapY: 80,
      rootGapX: 80,
      columnGapX: 80
    },
    (level) => {
      if (level === 1) {
        return style.moduleGap ?? 3;
      }
      return style.functionGap;
    }
  );
};

export const ModuleGeneratorV2 = () => {
  const [jsonText, setJsonText] = useState(defaultJson);
  const [collapsedNodePaths, setCollapsedNodePaths] = useState<string[]>([]);
  const [nodes, setNodes] = useState<Node<NodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [nodeStyle, setNodeStyle] = useState<NodeStyleConfig>({
    ...defaultNodeStyle,
    fontSize: 18 // Default 18px font size for compact mode
  });

  const generate = useCallback(async (input: string, style: NodeStyleConfig) => {
    setGenerating(true);
    try {
      const tree = parseModuleTree(input);
      const filteredTree = tree;
      const graph = treeToGraphCompact(filteredTree, style);
      const layouted = await buildLayoutCompact(graph.nodes, graph.edges, style);
      // Run beautifyLayout on the layouted nodes to ensure they strictly follow the JSON order initially
      const orderedNodes = beautifyLayout(layouted.nodes, layouted.edges, style);
      setNodes(orderedNodes);
      setEdges(layouted.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "生成失败");
    } finally {
      setGenerating(false);
    }
  }, []);

  const handleBeautify = useCallback(() => {
    if (!nodes.length) return;
    const nextNodes = beautifyLayout(nodes, edges, nodeStyle);
    setNodes(nextNodes);
  }, [edges, nodes, nodeStyle]);

  const handleCompact = useCallback(() => {
    if (!nodes.length) return;
    const nextNodes = compactLayout(nodes, edges);
    setNodes(nextNodes);
  }, [edges, nodes]);

  const handleGenerate = useCallback(() => {
    void generate(jsonText, nodeStyle);
  }, [generate, nodeStyle, jsonText]);

  const handleReset = useCallback(() => {
    setJsonText(defaultJson);
    setNodeStyle({
      ...defaultNodeStyle,
      fontSize: 18
    });
    setCollapsedNodePaths([]);
  }, []);

  const handleNodeStyleChange = useCallback(
    (nextStyle: NodeStyleConfig) => {
      setNodeStyle(nextStyle);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void generate(jsonText, nodeStyle);
    }, 300);

    return () => clearTimeout(timer);
  }, [jsonText, nodeStyle, generate]);

  const handleNodesChange = useCallback<OnNodesChange>((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  const handleNodeLabelEdit = useCallback((nodeId: string, label: string) => {
    const normalized = label.trim();
    if (!normalized) return;

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id !== nodeId) return node;
        const kind = node.data.kind;
        const level = node.data.level;
        const size = calcNodeSizeCompact(normalized, kind, level, nodeStyle);

        return {
          ...node,
          data: {
            ...node.data,
            label: normalized
          },
          style: {
            ...node.style,
            width: size.width,
            height: size.height
          }
        };
      })
    );
  }, [nodeStyle]);

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("diagram-export-target");
    if (!target) return;
    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#f3f4f6",
      pixelRatio: 2
    });
    const link = document.createElement("a");
    link.download = `模块图2-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleExportVisio = useCallback(() => {
    exportToVisio(nodes, edges);
  }, [nodes, edges]);

  return (
    <>
      <Toolbar
        generating={generating}
        showGrid={showGrid}
        disableBeautify={nodeStyle.layoutDirection === "LR"}
        onGenerate={handleGenerate}
        onToggleGrid={() => setShowGrid((prev) => !prev)}
        onBeautify={handleBeautify}
        onCompact={handleCompact}
        onReset={handleReset}
        onExportPng={() => void handleExportPng()}
        onExportVisio={handleExportVisio}
      />
      <section className="workspace">
        <InputPanel
          value={jsonText}
          onChange={setJsonText}
          errorMessage={errorMessage}
          nodeStyle={nodeStyle}
          onNodeStyleChange={handleNodeStyleChange}
          collapsedNodePaths={collapsedNodePaths}
          onCollapsedNodePathsChange={setCollapsedNodePaths}
        />
        <DiagramCanvas
          nodes={nodes}
          edges={edges}
          showGrid={showGrid}
          onNodesChange={handleNodesChange}
          onNodeLabelEdit={handleNodeLabelEdit}
        />
      </section>
    </>
  );
};
