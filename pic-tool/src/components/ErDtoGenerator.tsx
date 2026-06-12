import { ChangeEvent, KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  Background,
  Controls,
  Edge,
  Handle,
  MiniMap,
  Node,
  NodeChange,
  NodeMouseHandler,
  NodeProps,
  NodeTypes,
  Position,
  ReactFlow,
  applyNodeChanges
} from "reactflow";
import { erDtoToFlow, ErDtoNodeData, updateErDtoEdgeHandles, updateErDtoLabel, updateErDtoLayout } from "../core/er-dto/flowAdapter";
import { getErDtoNodeSize } from "../core/er-dto/layout";
import { layoutErDtoGraph } from "../core/er-dto/layout";
import { parseDotToErDto } from "../core/er-dto/dotParser";
import { ErDtoGraph } from "../types/er-dto";

const defaultDot = `digraph ER {
  User [kind="entity", label="用户"];
  Order [kind="entity", label="订单"];

  username [kind="attribute", entity="User", label="用户名"];
  orderNo [kind="attribute", entity="Order", label="订单编号"];

  owns [kind="relationship", label="下单"];

  User -> owns [cardinality="1"];
  owns -> Order [cardinality="N"];
}`;

const EditableLabel = ({ id, data }: NodeProps<ErDtoNodeData>) => {
  const [draft, setDraft] = useState(data.label);

  useEffect(() => {
    setDraft(data.label);
  }, [data.label, data.editing]);

  const commit = useCallback(() => {
    data.onCommitEdit?.(id, draft);
  }, [data, draft, id]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      commit();
    }

    if (event.key === "Escape") {
      data.onCommitEdit?.(id, data.label);
    }
  };

  if (data.editing) {
    return (
      <input
        className="node-inline-input"
        autoFocus
        value={draft}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    );
  }

  return <span>{data.label}</span>;
};

const ErDtoHandles = () => (
  <>
    <Handle id="source-left" type="source" position={Position.Left} />
    <Handle id="target-left" type="target" position={Position.Left} />
    <Handle id="source-right" type="source" position={Position.Right} />
    <Handle id="target-right" type="target" position={Position.Right} />
    <Handle id="source-top" type="source" position={Position.Top} />
    <Handle id="target-top" type="target" position={Position.Top} />
    <Handle id="source-bottom" type="source" position={Position.Bottom} />
    <Handle id="target-bottom" type="target" position={Position.Bottom} />
  </>
);

const EntityNode = (props: NodeProps<ErDtoNodeData>) => (
  <div
    className="er-dto-entity-node"
    style={{
      fontFamily: props.data.fontFamily,
      fontSize: props.data.fontSize ? `${props.data.fontSize}px` : undefined,
      borderWidth: props.data.borderWidth ? `${props.data.borderWidth}px` : undefined
    }}
    onDoubleClick={() => props.data.onStartEdit?.(props.id)}
  >
    <ErDtoHandles />
    <EditableLabel {...props} />
  </div>
);

const AttributeNode = (props: NodeProps<ErDtoNodeData>) => (
  <div
    className="er-dto-attribute-node"
    style={{
      fontFamily: props.data.fontFamily,
      fontSize: props.data.fontSize ? `${props.data.fontSize}px` : undefined,
      borderWidth: props.data.borderWidth ? `${props.data.borderWidth}px` : undefined
    }}
    onDoubleClick={() => props.data.onStartEdit?.(props.id)}
  >
    <ErDtoHandles />
    <EditableLabel {...props} />
  </div>
);

const RelationshipNode = (props: NodeProps<ErDtoNodeData>) => (
  <div
    className="er-dto-relationship-shell"
    style={{
      fontFamily: props.data.fontFamily,
      fontSize: props.data.fontSize ? `${props.data.fontSize}px` : undefined
    }}
    onDoubleClick={() => props.data.onStartEdit?.(props.id)}
  >
    <ErDtoHandles />
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="50,0 100,50 50,100 0,50" fill="#ffffff" stroke="#111827" strokeWidth={props.data.borderWidth ?? 1} />
    </svg>
    <div className="er-dto-relationship-label">
      <EditableLabel {...props} />
    </div>
  </div>
);

const ER_DTO_DEFAULT_FONT_FAMILY = "SimSun";
const ER_DTO_DEFAULT_FONT_SIZE = 12;
const ER_DTO_DEFAULT_BORDER_WIDTH = 1;
const ER_DTO_DEFAULT_EDGE_WIDTH = 1;
const ER_DTO_DEFAULT_SHOW_ATTRIBUTES = true;

const getVisibleErDtoGraph = (sourceGraph: ErDtoGraph, showAttributes: boolean): ErDtoGraph => {
  if (showAttributes) {
    return sourceGraph;
  }

  const visibleNodeIds = new Set(
    sourceGraph.nodes.filter((node) => node.kind !== "attribute").map((node) => node.id)
  );

  return {
    ...sourceGraph,
    nodes: sourceGraph.nodes.filter((node) => visibleNodeIds.has(node.id)),
    edges: sourceGraph.edges.filter((edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)),
    layout: Object.fromEntries(
      Object.entries(sourceGraph.layout).filter(([nodeId]) => visibleNodeIds.has(nodeId))
    )
  };
};

const downloadTextFile = (filename: string, content: string, type = "application/json") => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
};

export const ErDtoGenerator = () => {
  const canvasPanelRef = useRef<HTMLElement | null>(null);
  const [dotText, setDotText] = useState(defaultDot);
  const [graph, setGraph] = useState<ErDtoGraph | null>(null);
  const [nodes, setNodes] = useState<Node<ErDtoNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [fontFamily, setFontFamily] = useState(ER_DTO_DEFAULT_FONT_FAMILY);
  const [fontSize, setFontSize] = useState(ER_DTO_DEFAULT_FONT_SIZE);
  const [borderWidth, setBorderWidth] = useState(ER_DTO_DEFAULT_BORDER_WIDTH);
  const [edgeWidth, setEdgeWidth] = useState(ER_DTO_DEFAULT_EDGE_WIDTH);
  const [showAttributes, setShowAttributes] = useState(ER_DTO_DEFAULT_SHOW_ATTRIBUTES);
  const hasResult = nodes.length > 0;

  const diagramStyleOptions = useMemo(
    () => ({
      fontFamily,
      fontSize,
      borderWidth,
      edgeWidth
    }),
    [borderWidth, edgeWidth, fontFamily, fontSize]
  );

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      erDtoEntity: EntityNode,
      erDtoAttribute: AttributeNode,
      erDtoRelationship: RelationshipNode
    }),
    []
  );

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    try {
      const parsedGraph = parseDotToErDto(dotText);
      const layoutedGraph = await layoutErDtoGraph(parsedGraph, diagramStyleOptions);
      setGraph(layoutedGraph);
      const flow = erDtoToFlow(getVisibleErDtoGraph(layoutedGraph, showAttributes), diagramStyleOptions);
      setNodes(flow.nodes);
      setEdges(flow.edges);
      setEditingNodeId(null);
      setErrorMessage("");
    } catch (error) {
      setGraph(null);
      setNodes([]);
      setEdges([]);
      setErrorMessage(error instanceof Error ? error.message : "ER-DTO 生成失败");
    } finally {
      setGenerating(false);
    }
  }, [diagramStyleOptions, dotText, showAttributes]);

  const handleRelayout = useCallback(async () => {
    if (!graph) {
      return;
    }

    setGenerating(true);
    try {
      const layoutedGraph = await layoutErDtoGraph({ ...graph, layout: {} }, diagramStyleOptions);
      setGraph(layoutedGraph);
      const flow = erDtoToFlow(getVisibleErDtoGraph(layoutedGraph, showAttributes), diagramStyleOptions);
      setNodes(flow.nodes);
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "ER-DTO 重新布局失败");
    } finally {
      setGenerating(false);
    }
  }, [diagramStyleOptions, graph, showAttributes]);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((prevNodes) => {
      const nextNodes = applyNodeChanges(changes, prevNodes);
      setEdges((currentEdges) => updateErDtoEdgeHandles(currentEdges, nextNodes));
      return nextNodes;
    });
  }, []);

  const handleCanvasKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select")) {
      return;
    }

    const offsetByKey: Record<string, { x: number; y: number }> = {
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }
    };
    const offset = offsetByKey[event.key];
    if (!offset) {
      return;
    }

    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;

    setNodes((currentNodes) => {
      const selectedNodeIds = new Set(currentNodes.filter((node) => node.selected).map((node) => node.id));
      if (!selectedNodeIds.size) {
        return currentNodes;
      }

      const nextNodes = currentNodes.map((node) =>
        selectedNodeIds.has(node.id)
          ? {
              ...node,
              position: {
                x: node.position.x + offset.x * step,
                y: node.position.y + offset.y * step
              }
            }
          : node
      );

      setEdges((currentEdges) => updateErDtoEdgeHandles(currentEdges, nextNodes));
      setGraph((currentGraph) => (currentGraph ? updateErDtoLayout(currentGraph, nextNodes) : currentGraph));
      return nextNodes;
    });
  }, []);

  const handleNodeDoubleClick: NodeMouseHandler = (_event, node) => {
    setEditingNodeId(node.id);
  };

  const handleCommitEdit = useCallback(
    (nodeId: string, label: string) => {
      const normalized = label.trim();
      if (!normalized) {
        setEditingNodeId(null);
        return;
      }

      setGraph((currentGraph) => {
        if (!currentGraph) {
          return currentGraph;
        }

        return updateErDtoLayout(updateErDtoLabel(currentGraph, nodeId, normalized), nodes);
      });
      setNodes((currentNodes) =>
        currentNodes.map((currentNode) =>
          currentNode.id === nodeId
            ? {
                ...currentNode,
                style: getErDtoNodeSize(currentNode.data.kind, normalized, diagramStyleOptions),
                data: {
                  ...currentNode.data,
                  label: normalized,
                  ...diagramStyleOptions
                }
              }
            : currentNode
        )
      );
      setEditingNodeId(null);
    },
    [diagramStyleOptions, nodes]
  );

  useEffect(() => {
    if (!graph) {
      return;
    }

    const flow = erDtoToFlow(getVisibleErDtoGraph(graph, showAttributes), diagramStyleOptions);
    setNodes(flow.nodes);
    setEdges(flow.edges);
    setEditingNodeId(null);
  }, [diagramStyleOptions, graph, showAttributes]);

  const syncGraphLayout = useCallback(
    (nextNodes: Node<ErDtoNodeData>[]) => {
      setGraph((currentGraph) => (currentGraph ? updateErDtoLayout(currentGraph, nextNodes) : currentGraph));
    },
    []
  );

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("er-dto-export-target");
    if (!target) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#ffffff",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `ER-DTO-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleExportJson = useCallback(() => {
    if (!graph) {
      return;
    }

    const exportGraph = updateErDtoLayout(graph, nodes);
    downloadTextFile(`ER-DTO-${Date.now()}.er`, JSON.stringify(exportGraph, null, 2));
  }, [graph, nodes]);

  const handleImportDotFile = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setDotText(String(reader.result ?? ""));
      setGraph(null);
      setNodes([]);
      setEdges([]);
      setEditingNodeId(null);
      setErrorMessage("");
    };
    reader.onerror = () => {
      setErrorMessage("DOT 文件读取失败");
    };
    reader.readAsText(file);
    event.target.value = "";
  }, []);

  const handleReset = useCallback(() => {
    setDotText(defaultDot);
    setGraph(null);
    setNodes([]);
    setEdges([]);
    setEditingNodeId(null);
    setErrorMessage("");
    setFontFamily(ER_DTO_DEFAULT_FONT_FAMILY);
    setFontSize(ER_DTO_DEFAULT_FONT_SIZE);
    setBorderWidth(ER_DTO_DEFAULT_BORDER_WIDTH);
    setEdgeWidth(ER_DTO_DEFAULT_EDGE_WIDTH);
    setShowAttributes(ER_DTO_DEFAULT_SHOW_ATTRIBUTES);
  }, []);

  const handleResetStyles = useCallback(() => {
    setFontFamily(ER_DTO_DEFAULT_FONT_FAMILY);
    setFontSize(ER_DTO_DEFAULT_FONT_SIZE);
    setBorderWidth(ER_DTO_DEFAULT_BORDER_WIDTH);
    setEdgeWidth(ER_DTO_DEFAULT_EDGE_WIDTH);
    setShowAttributes(ER_DTO_DEFAULT_SHOW_ATTRIBUTES);
  }, []);

  return (
    <>
      <header className="toolbar">
        <div className="brand">ER-DTO</div>
        <div className="toolbar-actions">
          <button type="button" onClick={() => void handleGenerate()} disabled={generating}>
            {generating ? "生成中..." : "生成 ER-DTO"}
          </button>
          <button type="button" onClick={() => void handleRelayout()} disabled={!hasResult || generating}>
            重新布局
          </button>
          <button type="button" onClick={handleReset}>
            恢复示例
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!hasResult}>
            导出 PNG
          </button>
          <button type="button" onClick={handleExportJson} disabled={!hasResult}>
            导出 .er
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <div className="er-dto-input-heading">
            <h2>DOT 输入</h2>
            <label className="er-dto-file-btn">
              导入 .dot
              <input type="file" accept=".dot,text/vnd.graphviz,text/plain" onChange={handleImportDotFile} />
            </label>
          </div>
          <textarea
            className="code-input er-dto-input"
            value={dotText}
            onChange={(event) => setDotText(event.target.value)}
            spellCheck={false}
          />
          <p className="usecase-tip">节点使用 kind="entity"、kind="attribute"、kind="relationship"。</p>
          <p className="usecase-tip">属性可用 entity="实体ID" 自动挂到实体；连线可用 cardinality="1" 或 "N"。</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="style-panel er-dto-style-panel">
            <div className="er-dto-style-heading">
              <h3>图表样式配置</h3>
              <button type="button" onClick={handleResetStyles}>
                重置样式
              </button>
            </div>
            <div className="er-dto-style-grid">
              <label>
                <span>字体</span>
                <select value={fontFamily} onChange={(event) => setFontFamily(event.target.value)}>
                  <option value="SimSun">宋体 (SimSun)</option>
                  <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                  <option value="SimHei">黑体 (SimHei)</option>
                  <option value="KaiTi">楷体 (KaiTi)</option>
                </select>
              </label>

              <label>
                <span>字体大小</span>
                <select value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))}>
                  <option value={22}>三号 (22px)</option>
                  <option value={20}>小三 (20px)</option>
                  <option value={18}>四号 (18px)</option>
                  <option value={16}>小四 (16px)</option>
                  <option value={14}>五号 (14px)</option>
                  <option value={12}>小五 (12px)</option>
                  <option value={10}>六号 (10px)</option>
                </select>
              </label>

              <label>
                <span>边框粗细 (px)</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={borderWidth}
                  onChange={(event) => setBorderWidth(Math.max(1, Number(event.target.value)))}
                />
              </label>

              <label>
                <span>连接线粗细 (px)</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={edgeWidth}
                  onChange={(event) => setEdgeWidth(Math.max(1, Number(event.target.value)))}
                />
              </label>

              <label className="er-dto-checkbox-label">
                <input
                  type="checkbox"
                  checked={showAttributes}
                  onChange={(event) => setShowAttributes(event.target.checked)}
                />
                <span>显示属性</span>
              </label>
            </div>
          </div>
        </section>

        <section
          ref={canvasPanelRef}
          className="canvas-panel er-dto-canvas-panel"
          id="er-dto-export-target"
          tabIndex={0}
          onKeyDown={handleCanvasKeyDown}
        >
          {hasResult ? (
            <ReactFlow
              nodes={nodes.map((node) => ({
                ...node,
                data: {
                  ...node.data,
                  editing: editingNodeId === node.id,
                  onStartEdit: setEditingNodeId,
                  onCommitEdit: handleCommitEdit
                }
              }))}
              edges={edges}
              fitView
              nodeTypes={nodeTypes}
              onNodesChange={handleNodesChange}
              onNodeDoubleClick={handleNodeDoubleClick}
              onNodeClick={() => canvasPanelRef.current?.focus()}
              onPaneClick={() => canvasPanelRef.current?.focus()}
              onNodeDragStop={(_event, _node, currentNodes) => syncGraphLayout(currentNodes)}
              defaultEdgeOptions={{ type: "straight" }}
              snapToGrid
              snapGrid={[10, 10]}
            >
              <Background gap={20} size={1} color="#d1d5db" />
              <MiniMap zoomable pannable />
              <Controls />
            </ReactFlow>
          ) : (
            <div className="er-placeholder">
              <p className="placeholder-hint">请粘贴 DOT 并点击“生成 ER-DTO”。</p>
            </div>
          )}
        </section>
      </section>
    </>
  );
};
