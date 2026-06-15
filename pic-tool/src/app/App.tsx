import { useCallback, useEffect, useState } from "react";
import { Edge, Node, NodeChange, OnNodesChange, applyNodeChanges } from "reactflow";
import { toPng } from "html-to-image";
import { InputPanel } from "../components/InputPanel";
import { DiagramCanvas } from "../components/DiagramCanvas";
import { SqlTableGenerator } from "../components/SqlTableGenerator";
import { UseCaseGenerator } from "../components/UseCaseGenerator";
import { ErGenerator } from "../components/ErGenerator";
import { ErDtoGenerator } from "../components/ErDtoGenerator";
import { EntityAttributeGenerator } from "../components/EntityAttributeGenerator";
import { FlowchartGenerator } from "../components/FlowchartGenerator";
import { SequenceDiagramGenerator } from "../components/SequenceDiagramGenerator";
import { ModuleGeneratorV2 } from "../components/ModuleGeneratorV2";
import { Toolbar } from "../components/Toolbar";
import { buildLayout } from "../core/layout";
import { parseModuleTree } from "../core/parser";
import { treeToGraph } from "../core/transformer";
import { defaultNodeStyle, NodeKind, NodeStyleConfig } from "../core/types";
import { exportToVisio } from "../core/visio-exporter";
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

type NodeData = {
  label: string;
  level: number;
  kind: NodeKind;
};

type GeneratorTab = "module" | "module2" | "usecase" | "table" | "er" | "erDto" | "ea" | "flowchart" | "sequence";

const TAB_ICONS: Record<GeneratorTab, JSX.Element> = {
  module: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  module2: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M3 12h18M3 18h18"/><circle cx="7" cy="6" r="2" fill="#8b5cf6" stroke="none"/>
      <circle cx="7" cy="12" r="2" fill="#8b5cf6" stroke="none"/><circle cx="7" cy="18" r="2" fill="#8b5cf6" stroke="none"/>
    </svg>
  ),
  usecase: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    </svg>
  ),
  table: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
    </svg>
  ),
  er: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="8" height="10" rx="1"/><rect x="14" y="7" width="8" height="10" rx="1"/>
      <path d="M10 12h4"/>
    </svg>
  ),
  erDto: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="7" height="6" rx="1"/><path d="M17.5 4 22 8.5 17.5 13 13 8.5Z"/>
      <ellipse cx="7" cy="18" rx="4" ry="2.5"/><path d="M10 7h3M15 13l-5 4"/>
    </svg>
  ),
  ea: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="12" rx="10" ry="6"/><circle cx="12" cy="12" r="2" fill="#ef4444" stroke="none"/>
      <path d="M2 12h4M18 12h4"/>
    </svg>
  ),
  flowchart: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="8" height="5" rx="1"/><rect x="8" y="17" width="8" height="5" rx="1"/>
      <path d="M12 7v4m0 2v4M5 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2m14-6h2a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-2"/>
      <path d="M5 12h4M15 12h4" strokeDasharray="2 2"/>
    </svg>
  ),
  sequence: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="5" height="4" rx="1"/><rect x="16" y="3" width="5" height="4" rx="1"/>
      <path d="M5.5 7v14M18.5 7v14M7 11h10"/><path d="m14 8 3 3-3 3"/>
      <path d="M17 17H6"/><path d="m9 14-3 3 3 3"/>
    </svg>
  )
};

const TAB_ITEMS: Array<{ key: GeneratorTab; label: string }> = [
  { key: "module", label: "功能模块图" },
  { key: "module2", label: "功能模块图2" },
  { key: "usecase", label: "用例图" },
  { key: "table", label: "三线表生成" },
  { key: "er", label: "ER图生成" },
  { key: "erDto", label: "ER-DTO" },
  { key: "ea", label: "实体属性图" },
  { key: "flowchart", label: "流程图生成" },
  { key: "sequence", label: "时序图生成" }
];

type TreeLayoutNode = {
  id: string;
  width: number;
  height: number;
  level: number;
  subtreeWidth: number;
  children: TreeLayoutNode[];
};

const calcNodeWidth = (label: string): number => {
  const minWidth = 96;
  const maxWidth = 220;
  return Math.min(maxWidth, Math.max(minWidth, label.length * 18));
};

const calcNodeHeight = (label: string, kind: NodeKind): number => {
  if (kind === "function") {
    return Math.max(120, label.length * 28);
  }

  return 54;
};

const ROOT_GAP_X = 140;
const LAYER_GAP_Y = 90;
const COLUMN_GAP_X = 150;
const VERTICAL_CHILD_GAP_Y = 36;
const CANVAS_PADDING_X = 40;
const CANVAS_PADDING_Y = 40;

const getNodeWidth = (node: Node<NodeData>): number => Number(node.style?.width ?? 140);

const getNodeHeight = (node: Node<NodeData>): number => Number(node.style?.height ?? 54);

const beautifyLayout = (
  currentNodes: Node<NodeData>[],
  currentEdges: Edge[],
  style: NodeStyleConfig
): Node<NodeData>[] => {
  const nodeById = new Map(currentNodes.map((node) => [node.id, node]));
  const childrenById = new Map<string, string[]>();
  const inDegreeById = new Map<string, number>();
  const levelHeights = new Map<number, number>();

  const getGapForLevel = (level: number): number => {
    if (level === 1) {
      // Parents are platforms (level 1), so children are modules (level 2)
      return style.moduleGap ?? 3;
    }
    // All other levels use functionGap
    return style.functionGap;
  };

  for (const node of currentNodes) {
    childrenById.set(node.id, []);
    inDegreeById.set(node.id, 0);
  }

  for (const edge of currentEdges) {
    const children = childrenById.get(edge.source);
    if (!children) {
      continue;
    }

    children.push(edge.target);
    inDegreeById.set(edge.target, (inDegreeById.get(edge.target) ?? 0) + 1);
  }

  const nodeIndexMap = new Map(currentNodes.map((node, idx) => [node.id, idx]));

  for (const [parentId, children] of childrenById) {
    children.sort((a, b) => {
      return (nodeIndexMap.get(a) ?? 0) - (nodeIndexMap.get(b) ?? 0);
    });

    childrenById.set(parentId, children);
  }

  const rootIds = currentNodes
    .filter((node) => (inDegreeById.get(node.id) ?? 0) === 0)
    .sort((a, b) => (nodeIndexMap.get(a.id) ?? 0) - (nodeIndexMap.get(b.id) ?? 0))
    .map((node) => node.id);

  if (!rootIds.length) {
    return currentNodes;
  }

  const visited = new Set<string>();

  const buildTree = (nodeId: string, level: number): TreeLayoutNode => {
    const current = nodeById.get(nodeId);
    if (!current) {
      return {
        id: nodeId,
        width: 140,
        height: 54,
        level,
        subtreeWidth: 140,
        children: []
      };
    }

    visited.add(nodeId);
    const childIds = (childrenById.get(nodeId) ?? []).filter((childId) => !visited.has(childId));
    const children = childIds.map((childId) => buildTree(childId, level + 1));
    const width = getNodeWidth(current);
    const height = getNodeHeight(current);

    const currentGap = getGapForLevel(level);
    const childrenWidth =
      children.reduce((sum, child) => sum + child.subtreeWidth, 0) +
      Math.max(0, children.length - 1) * currentGap;
    const subtreeWidth = Math.max(width, childrenWidth);

    levelHeights.set(level, Math.max(levelHeights.get(level) ?? 0, height));

    return {
      id: nodeId,
      width,
      height,
      level,
      subtreeWidth,
      children
    };
  };

  const rootTrees = rootIds.map((rootId) => buildTree(rootId, 0));
  const yByLevel = new Map<number, number>();
  let currentY = CANVAS_PADDING_Y;
  const maxLevel = Math.max(...Array.from(levelHeights.keys()));

  for (let level = 0; level <= maxLevel; level += 1) {
    yByLevel.set(level, currentY);
    currentY += (levelHeights.get(level) ?? 54) + LAYER_GAP_Y;
  }

  const positionById = new Map<string, { x: number; y: number }>();

  const placeTree = (tree: TreeLayoutNode, leftX: number) => {
    const nodeX = leftX + (tree.subtreeWidth - tree.width) / 2;
    const nodeY = yByLevel.get(tree.level) ?? CANVAS_PADDING_Y;
    positionById.set(tree.id, { x: nodeX, y: nodeY });

    const currentNode = nodeById.get(tree.id);
    const parentKind = currentNode?.data.kind ?? "module";

    if (parentKind === "function") {
      const centerX = nodeX + tree.width / 2;
      let cursorY = nodeY + tree.height + VERTICAL_CHILD_GAP_Y;

      for (const child of tree.children) {
        const childNodeX = centerX - child.width / 2;
        positionById.set(child.id, { x: childNodeX, y: cursorY });

        if (child.children.length > 0) {
          const branchLeftX = centerX - child.subtreeWidth / 2;
          placeTree(child, branchLeftX);
        }

        const childHeight = levelHeights.get(child.level) ?? child.height;
        cursorY += childHeight + VERTICAL_CHILD_GAP_Y;
      }

      return;
    }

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

  let rootX = CANVAS_PADDING_X;
  for (const root of rootTrees) {
    placeTree(root, rootX);
    rootX += root.subtreeWidth + ROOT_GAP_X + COLUMN_GAP_X;
  }

  return currentNodes.map((node) => {
    const target = positionById.get(node.id);

    if (!target) {
      return node;
    }

    return {
      ...node,
      position: {
        x: target.x,
        y: target.y
      }
    };
  });
};

const filterHiddenNodes = (
  node: any,
  hiddenPaths: string[],
  currentPath: string = ""
): any | null => {
  const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;
  if (hiddenPaths.includes(nodePath)) {
    return null;
  }
  return {
    ...node,
    children: node.children
      ? node.children
          .map((child: any) => filterHiddenNodes(child, hiddenPaths, nodePath))
          .filter((child: any): child is any => child !== null)
      : undefined
  };
};

export const App = () => {
  const [jsonText, setJsonText] = useState(defaultJson);
  const [collapsedNodePaths, setCollapsedNodePaths] = useState<string[]>([]);
  const [hiddenNodePaths, setHiddenNodePaths] = useState<string[]>([]);
  const [nodes, setNodes] = useState<Node<NodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [nodeStyle, setNodeStyle] = useState<NodeStyleConfig>(defaultNodeStyle);
  const [activeTab, setActiveTab] = useState<GeneratorTab>("module");

  const generate = useCallback(async (input: string, style: NodeStyleConfig) => {
    setGenerating(true);

    try {
      const tree = parseModuleTree(input);
      const filteredTree = filterHiddenNodes(tree, hiddenNodePaths);
      const graph = treeToGraph(filteredTree || tree, style);
      const layouted = await buildLayout(graph.nodes, graph.edges, style);
      const beautifiedNodes = beautifyLayout(layouted.nodes, layouted.edges, style);
      setNodes(beautifiedNodes);
      setEdges(layouted.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "生成失败");
    } finally {
      setGenerating(false);
    }
  }, [hiddenNodePaths]);

  const handleBeautify = useCallback(() => {
    if (!nodes.length) {
      return;
    }

    const nextNodes = beautifyLayout(nodes, edges, nodeStyle);
    setNodes(nextNodes);
  }, [edges, nodes, nodeStyle]);

  const handleGenerate = useCallback(() => {
    void generate(jsonText, nodeStyle);
  }, [generate, nodeStyle, jsonText]);

  const handleReset = useCallback(() => {
    setJsonText(defaultJson);
    setNodeStyle(defaultNodeStyle);
    setCollapsedNodePaths([]);
    setHiddenNodePaths([]);
  }, []);

  const handleNodeStyleChange = useCallback(
    (nextStyle: NodeStyleConfig) => {
      setNodeStyle(nextStyle);
    },
    []
  );

  useEffect(() => {
    if (activeTab !== "module") return;

    const timer = setTimeout(() => {
      void generate(jsonText, nodeStyle);
    }, 300);

    return () => clearTimeout(timer);
  }, [jsonText, nodeStyle, activeTab, generate]);

  const handleNodesChange = useCallback<OnNodesChange>((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  const handleNodeLabelEdit = useCallback((nodeId: string, label: string) => {
    const normalized = label.trim();
    if (!normalized) {
      return;
    }

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id !== nodeId) {
          return node;
        }

        const kind = node.data.kind;
        const width = kind === "function" ? 64 : calcNodeWidth(normalized);
        const height = calcNodeHeight(normalized, kind);

        return {
          ...node,
          data: {
            ...node.data,
            label: normalized
          },
          style: {
            ...node.style,
            width,
            height
          }
        };
      })
    );
  }, []);

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("diagram-export-target");
    if (!target) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#f3f4f6",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `模块图-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleExportVisio = useCallback(() => {
    exportToVisio(nodes, edges);
  }, [nodes, edges]);

  return (
    <main className="app-shell">
      <nav className="top-tabs" aria-label="生成器类型切换">
        {TAB_ITEMS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={activeTab === tab.key ? "tab-btn tab-btn-active" : "tab-btn"}
            onClick={() => setActiveTab(tab.key)}
          >
            {TAB_ICONS[tab.key]}
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "module" ? (
        <>
          <Toolbar
            generating={generating}
            showGrid={showGrid}
            disableBeautify={nodeStyle.layoutDirection === "LR"}
            onGenerate={handleGenerate}
            onToggleGrid={() => setShowGrid((prev) => !prev)}
            onBeautify={() => void handleBeautify()}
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
              hiddenNodePaths={hiddenNodePaths}
              onHiddenNodePathsChange={setHiddenNodePaths}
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
      ) : activeTab === "module2" ? (
        <ModuleGeneratorV2 />
      ) : activeTab === "table" ? (
        <SqlTableGenerator />
      ) : activeTab === "usecase" ? (
        <UseCaseGenerator />
      ) : activeTab === "ea" ? (
        <EntityAttributeGenerator />
      ) : activeTab === "erDto" ? (
        <ErDtoGenerator />
      ) : activeTab === "flowchart" ? (
        <FlowchartGenerator />
      ) : activeTab === "sequence" ? (
        <SequenceDiagramGenerator />
      ) : (
        <ErGenerator />
      )}
    </main>
  );
};
