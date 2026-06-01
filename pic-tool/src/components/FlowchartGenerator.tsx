import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  Controls,
  Edge,
  Node,
  NodeChange,
  NodeProps,
  Handle,
  Position,
  applyNodeChanges
} from "reactflow";
import { toPng } from "html-to-image";
import ELK from "elkjs/lib/elk.bundled.js";
import { parseMermaidFlowchart } from "../core/mermaid-parser";
import { FlowNodeData } from "../types/flowchart";

const elk = new ELK();

const defaultMermaid = `flowchart TD
    A[开始] --> B(处理数据)
    B --> C{是否成功?}
    C -- 是 --> D([输出结果])
    C -- 否 --> E[报错退出]`;

const FlowNodeComponent = ({ data }: NodeProps<FlowNodeData>) => {
  const padX = data.paddingX ?? 15;
  const padY = data.paddingY ?? 5;
  const borderWidth = data.borderWidth ?? 1;
  const fontSize = data.fontSize ?? 12;
  const fontFamily = data.fontFamily ?? "SimSun";
  
  let shapeClass = "flow-shape-rect";
  let content = <span style={{ zIndex: 1 }}>{data.label}</span>;
  
  if (data.shape === "rounded") {
    shapeClass = "flow-shape-rounded";
  } else if (data.shape === "stadium") {
    shapeClass = "flow-shape-stadium";
  } else if (data.shape === "circle") {
    shapeClass = "flow-shape-circle";
  } else if (data.shape === "subroutine") {
    shapeClass = "flow-shape-subroutine";
  } else if (data.shape === "database") {
    shapeClass = "flow-shape-database";
  } else if (data.shape === "diamond") {
    shapeClass = "flow-shape-diamond";
    content = <span className="flow-diamond-text">{data.label}</span>;
  }

  return (
    <div
      className={`flow-node-base ${shapeClass}`}
      style={{
        fontSize: `${fontSize}px`,
        fontFamily,
        width: "100%",
        height: "100%",
        padding: data.shape === "diamond" || data.shape === "circle" ? undefined : `${padY}px ${padX}px`,
        ["--flow-border-width" as any]: `${borderWidth}px`,
        ["--flow-border-color" as any]: data.borderColor || "#111827",
        ["--flow-bg" as any]: data.backgroundColor || "#ffffff",
      }}
    >
      <Handle type="target" position={Position.Top} id="top" style={{ background: "#555" }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: "#555" }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: "#555" }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: "#555" }} />
      {content}
    </div>
  );
};

const getTextSize = (text: string, fontSize: number) => {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0 && code <= 127) {
      width += 0.55 * fontSize;
    } else {
      width += 1.0 * fontSize;
    }
  }
  const height = 1.2 * fontSize;
  return { width, height };
};

const getNodeDimensions = (label: string, shape: string, fontSize: number, padX: number, padY: number) => {
  const { width: textWidth, height: textHeight } = getTextSize(label, fontSize);
  let w = textWidth + padX * 2;
  let h = textHeight + padY * 2;

  if (shape === "circle") {
    const size = Math.max(w, h);
    w = size;
    h = size;
  } else if (shape === "diamond") {
    const size = Math.max(w, h) * 1.414;
    w = size;
    h = size;
  }
  return { width: Math.max(50, Math.ceil(w)), height: Math.max(30, Math.ceil(h)) };
};

export const FlowchartGenerator = () => {
  const [mermaidText, setMermaidText] = useState(defaultMermaid);
  const [nodes, setNodes] = useState<Node<FlowNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const [fontFamily, setFontFamily] = useState("SimSun");
  const [fontSize, setFontSize] = useState(12);
  const [borderWidth, setBorderWidth] = useState(1);
  const [paddingX, setPaddingX] = useState(15);
  const [paddingY, setPaddingY] = useState(5);
  const [edgeWidth, setEdgeWidth] = useState(1);
  const [nodeGap, setNodeGap] = useState(60);
  const [layerGap, setLayerGap] = useState(80);

  const nodeTypes = useMemo(() => ({
    flowNode: FlowNodeComponent
  }), []);

  const generateFlowchart = useCallback(async (code: string) => {
    try {
      const parsed = parseMermaidFlowchart(code);
      const directionMap: Record<string, string> = {
        TD: "DOWN",
        TB: "DOWN",
        LR: "RIGHT",
        RL: "LEFT",
        BT: "UP"
      };
      const elkDir = directionMap[parsed.direction] || "DOWN";

      const children = parsed.nodes.map((node) => {
        const dims = getNodeDimensions(node.label, node.shape, fontSize, paddingX, paddingY);
        return {
          id: node.id,
          width: dims.width,
          height: dims.height,
          layoutOptions: {
            "elk.portConstraints": "FREE"
          }
        };
      });

      const elkEdges = parsed.edges.map((edge) => ({
        id: edge.id,
        sources: [edge.source],
        targets: [edge.target]
      }));

      const elkGraph = {
        id: "root",
        layoutOptions: {
          "elk.algorithm": "layered",
          "elk.direction": elkDir,
          "elk.layered.spacing.nodeNodeBetweenLayers": String(layerGap),
          "elk.spacing.nodeNode": String(nodeGap),
          "elk.edgeRouting": "ORTHOGONAL"
        },
        children,
        edges: elkEdges
      };

      const layoutResult = (await elk.layout(elkGraph)) as any;

      const layoutedNodes: Node<FlowNodeData>[] = parsed.nodes.map((node) => {
        const layoutNode = layoutResult.children?.find((c: any) => c.id === node.id);
        const dims = getNodeDimensions(node.label, node.shape, fontSize, paddingX, paddingY);
        return {
          id: node.id,
          type: "flowNode",
          position: {
            x: layoutNode?.x ?? 0,
            y: layoutNode?.y ?? 0
          },
          data: {
            label: node.label,
            shape: node.shape,
            borderWidth,
            fontSize,
            fontFamily,
            paddingX,
            paddingY
          },
          style: {
            width: dims.width,
            height: dims.height
          }
        };
      });

      const layoutedEdges: Edge[] = parsed.edges.map((edge) => {
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label,
          type: "step",
          style: {
            stroke: "#111827",
            strokeWidth: edgeWidth
          },
          labelStyle: {
            fontSize: `${fontSize - 2}px`,
            fontFamily,
            fill: "#374151"
          },
          markerEnd: edge.style === "line" ? undefined : {
            type: "arrowclosed" as any,
            width: 16,
            height: 16,
            color: "#111827"
          },
          animated: edge.style === "dotted"
        };
      });

      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
      setErrorMessage("");
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "流程图解析或布局失败");
    }
  }, [fontFamily, fontSize, borderWidth, paddingX, paddingY, edgeWidth, nodeGap, layerGap]);

  useEffect(() => {
    void generateFlowchart(mermaidText);
  }, [mermaidText, generateFlowchart]);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  const handleResetStyles = () => {
    setFontFamily("SimSun");
    setFontSize(12);
    setBorderWidth(1);
    setPaddingX(15);
    setPaddingY(5);
    setEdgeWidth(1);
    setNodeGap(60);
    setLayerGap(80);
  };

  const handleResetExample = () => {
    setMermaidText(defaultMermaid);
    handleResetStyles();
  };

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("flow-export-target");
    if (!target) return;
    try {
      const dataUrl = await toPng(target, {
        cacheBust: true,
        backgroundColor: "#f3f4f6",
        pixelRatio: 2
      });
      const link = document.createElement("a");
      link.download = `流程图-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    }
  }, []);

  const hasResult = nodes.length > 0;

  return (
    <>
      <header className="generator-header">
        <div className="header-title">
          <h1>流程图生成 (Mermaid)</h1>
          <p className="header-subtitle">基于 Mermaid 语法生成美观的流程图，支持自定义样式与自动布局</p>
        </div>
        <div className="header-actions">
          <button type="button" onClick={() => void generateFlowchart(mermaidText)} className="primary-btn">
            生成流程图
          </button>
          <button type="button" onClick={handleResetExample}>
            恢复示例
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!hasResult}>
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <h2>Mermaid 语法输入</h2>
          <textarea
            className="code-input sql-input"
            value={mermaidText}
            onChange={(event) => setMermaidText(event.target.value)}
            spellCheck={false}
            placeholder={`例如:\nflowchart TD\n  A[开始] --> B(处理)\n  B --> C{决策}`}
          />
          <p className="usecase-tip">{"支持的形状：[矩形], (圆角矩形), ([体育场/药丸形]), ((圆形)), [[子程序]], [(数据库)], { 菱形决策 }。"}</p>
          <p className="usecase-tip">{"支持的连线：--> (实线带箭头), --- (实线无箭头), ==> (粗线), -.-> (虚线)。"}</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="style-panel" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>图表样式配置</h3>
              <button
                type="button"
                onClick={handleResetStyles}
                style={{
                  border: "1px solid #d1d5db",
                  background: "#f9fafb",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer"
                }}
              >
                重置样式
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>字体</span>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                >
                  <option value="SimSun">宋体 (SimSun)</option>
                  <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                  <option value="KaiTi">楷体 (KaiTi)</option>
                  <option value="SimHei">黑体 (SimHei)</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>字体大小 (px)</span>
                <input
                  type="number"
                  list="flow-font-size-presets"
                  min={8}
                  max={36}
                  value={fontSize}
                  onChange={(e) => setFontSize(Math.max(8, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>边框粗细 (px)</span>
                <input
                  type="number"
                  list="flow-border-presets"
                  min={1}
                  max={8}
                  value={borderWidth}
                  onChange={(e) => setBorderWidth(Math.max(1, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>连线粗细 (px)</span>
                <input
                  type="number"
                  list="flow-border-presets"
                  min={1}
                  max={8}
                  value={edgeWidth}
                  onChange={(e) => setEdgeWidth(Math.max(1, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>节点横向内边距 (px)</span>
                <input
                  type="number"
                  list="flow-padding-x-presets"
                  min={0}
                  max={50}
                  value={paddingX}
                  onChange={(e) => setPaddingX(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>节点纵向内边距 (px)</span>
                <input
                  type="number"
                  list="flow-padding-y-presets"
                  min={0}
                  max={50}
                  value={paddingY}
                  onChange={(e) => setPaddingY(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>同层间距 / 节点间距 (px)</span>
                <input
                  type="number"
                  list="flow-gap-presets"
                  min={10}
                  max={200}
                  value={nodeGap}
                  onChange={(e) => setNodeGap(Math.max(10, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>层间间距 / 行间距 (px)</span>
                <input
                  type="number"
                  list="flow-layer-gap-presets"
                  min={10}
                  max={300}
                  value={layerGap}
                  onChange={(e) => setLayerGap(Math.max(10, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="canvas-panel ea-canvas-panel" id="flow-export-target">
          {hasResult ? (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodesChange={handleNodesChange}
              nodeTypes={nodeTypes}
              snapToGrid
              snapGrid={[10, 10]}
            >
              <Controls />
            </ReactFlow>
          ) : (
            <div className="er-placeholder">
              <p className="placeholder-hint">请先输入 Mermaid 语法并点击“生成流程图”。</p>
            </div>
          )}
        </section>
      </section>

      <datalist id="flow-font-size-presets">
        <option value="12" />
        <option value="14" />
        <option value="16" />
        <option value="18" />
        <option value="20" />
      </datalist>
      <datalist id="flow-border-presets">
        <option value="1" />
        <option value="2" />
        <option value="3" />
        <option value="4" />
      </datalist>
      <datalist id="flow-padding-x-presets">
        <option value="10" />
        <option value="15" />
        <option value="20" />
        <option value="25" />
        <option value="30" />
      </datalist>
      <datalist id="flow-padding-y-presets">
        <option value="3" />
        <option value="5" />
        <option value="8" />
        <option value="10" />
        <option value="12" />
      </datalist>
      <datalist id="flow-gap-presets">
        <option value="40" />
        <option value="60" />
        <option value="80" />
        <option value="100" />
        <option value="120" />
      </datalist>
      <datalist id="flow-layer-gap-presets">
        <option value="60" />
        <option value="80" />
        <option value="100" />
        <option value="120" />
        <option value="150" />
      </datalist>
    </>
  );
};
