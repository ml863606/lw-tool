import { useCallback, useEffect, useState } from "react";
import { toPng } from "html-to-image";
import {
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeChange,
  NodeProps,
  Position,
  ReactFlow,
  applyNodeChanges
} from "reactflow";

type UseCaseInput = {
  system: string;
  actors: Array<{
    name: string;
    modules: Array<{
      name: string;
      functions: Array<{ name: string }>;
    }>;
  }>;
};

type EllipseSize = {
  width: number;
  height: number;
};

const MODULE_MIN_SIZE: EllipseSize = { width: 100, height: 40 };
const MODULE_MAX_SIZE: EllipseSize = { width: 320, height: 160 };
const FUNCTION_MIN_SIZE: EllipseSize = { width: 80, height: 20 };
const SIZE_GAP = 5;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const normalizeEllipseSizes = (
  moduleSize: EllipseSize,
  functionSize: EllipseSize
): { moduleSize: EllipseSize; functionSize: EllipseSize } => {
  const safeModule: EllipseSize = {
    width: clamp(moduleSize.width, MODULE_MIN_SIZE.width, MODULE_MAX_SIZE.width),
    height: clamp(moduleSize.height, MODULE_MIN_SIZE.height, MODULE_MAX_SIZE.height)
  };

  const maxFunctionWidth = Math.max(FUNCTION_MIN_SIZE.width, safeModule.width - SIZE_GAP);
  const maxFunctionHeight = Math.max(FUNCTION_MIN_SIZE.height, safeModule.height - SIZE_GAP);

  const safeFunction: EllipseSize = {
    width: clamp(functionSize.width, FUNCTION_MIN_SIZE.width, maxFunctionWidth),
    height: clamp(functionSize.height, FUNCTION_MIN_SIZE.height, maxFunctionHeight)
  };

  return {
    moduleSize: safeModule,
    functionSize: safeFunction
  };
};

const calcAdaptiveEllipseSize = (label: string, minSize: EllipseSize, maxSize: EllipseSize): EllipseSize => {
  const textLength = Math.max(1, Array.from(label.trim()).length);
  const estimatedTextWidth = textLength * 16;

  const width = clamp(estimatedTextWidth + 48, minSize.width, maxSize.width);
  // Force height to be suitable for single line
  const height = clamp(40, minSize.height, maxSize.height);

  return {
    width,
    height
  };
};

const resolveEllipseSize = (
  baseSize: EllipseSize,
  textAdaptiveSize: EllipseSize,
  minSize: EllipseSize,
  maxSize: EllipseSize
): EllipseSize => ({
  width: clamp(Math.max(baseSize.width, textAdaptiveSize.width), minSize.width, maxSize.width),
  height: clamp(Math.max(baseSize.height, textAdaptiveSize.height), minSize.height, maxSize.height)
});

const defaultUseCaseText = `{
  "system": "用户管理系统",
  "actors": [
    {
      "name": "参与者",
      "modules": [
        {
          "name": "商品管理",
          "functions": [
            { "name": "新增商品" },
            { "name": "修改" }
          ]
        },
        {
          "name": "用户管理",
          "functions": [
            { "name": "新增用户" },
            { "name": "修改用户" }
          ]
        }
      ]
    }
  ]
}`;

const ActorNode = ({ data }: NodeProps<{ label: string; iconStyle?: "drawio" | "visio"; fontFamily?: string; fontSize?: number; handleOffset?: number }>) => {
  const isVisio = data?.iconStyle === "visio";
  const offset = data?.handleOffset !== undefined ? data.handleOffset : 40;
  return (
    <div className="usecase-actor-node" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Handle type="source" position={Position.Right} style={{ right: "28px", top: `${offset}px`, transform: "translateY(-50%)", opacity: 0 }} />
      <Handle type="target" position={Position.Right} style={{ right: "28px", top: `${offset}px`, transform: "translateY(-50%)", opacity: 0 }} />
      <div style={{ width: "60px", height: "100px" }}>
        {isVisio ? (
          <svg viewBox="0 0 60 100" width="100%" height="100%">
            {/* Visio Style Actor */}
            <circle cx="30" cy="15" r="8" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
            <line x1="30" y1="23" x2="30" y2="27" stroke="#111827" strokeWidth="1.5" />
            <path
              d="M 30 27 L 42 27 L 46 31 L 46 67 L 39 67 L 39 43 L 39 91 L 21 91 L 21 43 L 21 67 L 14 67 L 14 31 L 18 27 Z"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="1.5"
              strokeLinejoin="miter"
            />
            <line x1="30" y1="91" x2="30" y2="51" stroke="#111827" strokeWidth="1.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 60 100" width="100%" height="100%">
            {/* Draw.io Style Actor */}
            <circle cx="30" cy="15" r="8" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
            <line x1="30" y1="23" x2="30" y2="50" stroke="#111827" strokeWidth="1.5" />
            <line x1="12" y1="33" x2="48" y2="33" stroke="#111827" strokeWidth="1.5" />
            <line x1="30" y1="50" x2="18" y2="78" stroke="#111827" strokeWidth="1.5" />
            <line x1="30" y1="50" x2="42" y2="78" stroke="#111827" strokeWidth="1.5" />
          </svg>
        )}
      </div>
      <div
        className="usecase-actor-label"
        style={{
          marginTop: "4px",
          fontFamily: data?.fontFamily ?? "SimSun",
          fontSize: data?.fontSize ? `${data.fontSize}px` : "16px",
          whiteSpace: "nowrap"
        }}
      >
        {String(data?.label ?? "")}
      </div>
    </div>
  );
};

const parseUseCaseInput = (text: string): UseCaseInput => {
  let raw: Partial<UseCaseInput>;

  try {
    raw = JSON.parse(text) as Partial<UseCaseInput>;
  } catch {
    throw new Error("输入内容不是合法 JSON，请检查格式");
  }

  if (!raw || typeof raw !== "object") {
    throw new Error("输入内容格式错误，请检查 JSON");
  }

  if (!raw.system || typeof raw.system !== "string") {
    throw new Error("缺少 system 字段");
  }

  const actors = Array.isArray(raw.actors)
    ? raw.actors
        .filter((item) => item?.name)
        .map((actor) => ({
          name: String(actor?.name ?? ""),
          modules: Array.isArray(actor?.modules)
            ? actor.modules
                .filter((module) => module?.name)
                .map((module) => ({
                  name: String(module?.name ?? ""),
                  functions: Array.isArray(module?.functions)
                    ? module.functions.filter((point) => point?.name).map((point) => ({ name: String(point.name) }))
                    : []
                }))
            : []
        }))
    : [];

  if (!actors.length) {
    throw new Error("请至少提供一个 actors 项");
  }

  const moduleCount = actors.reduce((sum, actor) => sum + actor.modules.length, 0);
  if (!moduleCount) {
    throw new Error("请至少提供一个模块（actors[].modules）");
  }

  return {
    system: raw.system,
    actors
  };
};

const buildUseCaseGraph = (
  input: UseCaseInput,
  moduleSize: EllipseSize,
  functionSize: EllipseSize,
  functionGap: number,
  unifiedFunctionWidth: boolean,
  actorIconStyle: "drawio" | "visio",
  fontFamily: string,
  fontSize: number,
  actorHandleOffset: number,
  usecaseGap: number,
  showFunctions: boolean
): { nodes: Node[]; edges: Edge[] } => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const moduleMap = new Map<string, { name: string; functions: string[]; functionSet: Set<string> }>();
  const actorToModules: Array<{ actorName: string; modules: string[] }> = [];

  input.actors.forEach((actor) => {
    const moduleNames: string[] = [];

    actor.modules.forEach((module) => {
      const moduleName = module.name.trim();
      if (!moduleName) return;

      if (!moduleNames.includes(moduleName)) {
        moduleNames.push(moduleName);
      }

      if (!moduleMap.has(moduleName)) {
        moduleMap.set(moduleName, { name: moduleName, functions: [], functionSet: new Set<string>() });
      }

      const moduleBucket = moduleMap.get(moduleName);
      if (!moduleBucket) return;

      module.functions.forEach((point) => {
        const functionName = point.name.trim();
        if (!functionName || moduleBucket.functionSet.has(functionName)) return;

        moduleBucket.functionSet.add(functionName);
        moduleBucket.functions.push(functionName);
      });
    });

    actorToModules.push({ actorName: actor.name, modules: moduleNames });
  });

  const centerUsecases = Array.from(moduleMap.values()).map((module) => ({
    id: module.name,
    name: module.name,
    functions: module.functions
  }));

  const centerX = 420;
  const rightX = 760;
  const centerTop = 120;
  const centerGap = usecaseGap;

  const moduleNodeIdByName = new Map<string, string>();
  const moduleY = new Map<string, number>();
  const moduleEllipseSizeByName = new Map<string, EllipseSize>();
  const actorNodeIdByName = new Map<string, string>();

  // Pre-calculate fixed width if needed
  let fixedWidth: number | undefined;
  if (unifiedFunctionWidth) {
    let maxW = FUNCTION_MIN_SIZE.width;
    centerUsecases.forEach(m => {
      m.functions.forEach(f => {
        const size = calcAdaptiveEllipseSize(f, FUNCTION_MIN_SIZE, functionSize);
        maxW = Math.max(maxW, size.width);
      });
    });
    fixedWidth = maxW;
  }

  centerUsecases.forEach((usecase, index) => {
    const nodeId = `module-${index}`;
    const y = centerTop + index * centerGap;
    const textAdaptiveModuleSize = calcAdaptiveEllipseSize(usecase.name, MODULE_MIN_SIZE, moduleSize);
    const adaptiveModuleSize = resolveEllipseSize(moduleSize, textAdaptiveModuleSize, MODULE_MIN_SIZE, moduleSize);

    moduleNodeIdByName.set(usecase.name, nodeId);
    moduleY.set(usecase.name, y);
    moduleEllipseSizeByName.set(usecase.name, adaptiveModuleSize);

    nodes.push({
      id: nodeId,
      position: { x: centerX, y },
      data: { label: usecase.name },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        width: adaptiveModuleSize.width,
        height: adaptiveModuleSize.height,
        border: "2px solid #111827",
        borderRadius: "50%",
        background: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "6px 14px",
        boxSizing: "border-box",
        fontSize: fontSize,
        fontFamily: fontFamily,
        whiteSpace: "nowrap"
      }
    });
  });

  if (showFunctions) {
    centerUsecases.forEach((module) => {
      const parentY = moduleY.get(module.name) ?? centerTop;
      const funcStep = 80 + functionGap;
      const startOffset = ((module.functions.length - 1) * funcStep) / 2;
      const parentEllipseSize = moduleEllipseSizeByName.get(module.name) ?? moduleSize;

      module.functions.forEach((functionName, functionIndex) => {
        const y = parentY - startOffset + functionIndex * funcStep;
        const nodeId = `function-${module.name}-${functionIndex}`;
        const functionMaxByParent: EllipseSize = {
          width: Math.max(FUNCTION_MIN_SIZE.width, parentEllipseSize.width - SIZE_GAP),
          height: Math.max(FUNCTION_MIN_SIZE.height, parentEllipseSize.height - SIZE_GAP)
        };
        const functionMaxSize: EllipseSize = {
          width: Math.min(functionSize.width, functionMaxByParent.width),
          height: Math.min(functionSize.height, functionMaxByParent.height)
        };
        const textAdaptiveFunctionSize = calcAdaptiveEllipseSize(functionName, FUNCTION_MIN_SIZE, functionMaxByParent);
        const adaptiveFunctionSize = resolveEllipseSize(
          functionMaxSize,
          textAdaptiveFunctionSize,
          FUNCTION_MIN_SIZE,
          functionMaxByParent
        );

        const finalWidth = fixedWidth ?? adaptiveFunctionSize.width;

        nodes.push({
          id: nodeId,
          position: { x: rightX, y },
          data: { label: functionName },
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
          style: {
            width: finalWidth,
            height: adaptiveFunctionSize.height,
            border: "2px solid #111827",
            borderRadius: "50%",
            background: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "6px 14px",
            boxSizing: "border-box",
            fontSize: fontSize,
            fontFamily: fontFamily,
            whiteSpace: "nowrap"
          }
        });

        const moduleNodeId = moduleNodeIdByName.get(module.name);
        if (moduleNodeId) {
          edges.push({
            id: `include-${moduleNodeId}-${nodeId}`,
            source: moduleNodeId,
            target: nodeId,
            type: "straight",
            label: "<<include>>",
            labelStyle: {
              fill: "#111827",
              fontStyle: "italic",
              fontSize: fontSize,
              fontFamily: fontFamily
            },
            style: {
              stroke: "#111827",
              strokeWidth: 1.5,
              strokeDasharray: "6 4"
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: "#111827"
            }
          });
        }
      });
    });
  }

  actorToModules.forEach((actor, index) => {
    const nodeId = `actor-${index}`;
    const relationTargets = actor.modules.filter((moduleName) => moduleY.has(moduleName));

    const targetY = relationTargets.length
      ? relationTargets.reduce((sum, moduleName) => sum + (moduleY.get(moduleName) ?? centerTop), 0) / relationTargets.length
      : centerTop + index * centerGap;

    actorNodeIdByName.set(actor.actorName, nodeId);

    nodes.push({
      id: nodeId,
      type: "actor",
      position: {
        x: 64,
        y: targetY - 44
      },
      data: { label: actor.actorName, iconStyle: actorIconStyle, fontFamily, fontSize, handleOffset: actorHandleOffset },
      sourcePosition: Position.Right,
      targetPosition: Position.Right,
      style: {
        width: 90,
        height: 120,
        border: "none",
        background: "transparent"
      }
    });
  });

  actorToModules.forEach((actor) => {
    const sourceId = actorNodeIdByName.get(actor.actorName);
    if (!sourceId) return;

    actor.modules.forEach((moduleName) => {
      const targetId = moduleNodeIdByName.get(moduleName);
      if (!targetId) return;

      edges.push({
        id: `association-${sourceId}-${targetId}`,
        source: sourceId,
        target: targetId,
        type: "straight",
        style: {
          stroke: "#111827",
          strokeWidth: 1.5
        }
      });
    });
  });

  return { nodes, edges };
};

export const UseCaseGenerator = () => {
  const [inputText, setInputText] = useState(defaultUseCaseText);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [moduleEllipseSize, setModuleEllipseSize] = useState<EllipseSize>({ width: 188, height: 88 });
  const [functionEllipseSize, setFunctionEllipseSize] = useState<EllipseSize>({ width: 122, height: 33 });
  const [functionGap, setFunctionGap] = useState(5);
  const [usecaseGap, setUsecaseGap] = useState(180);
  const [unifiedFunctionWidth, setUnifiedFunctionWidth] = useState(true);
  const [showFunctions, setShowFunctions] = useState(true);
  const [actorIconStyle, setActorIconStyle] = useState<"drawio" | "visio">("drawio");
  const [fontFamily, setFontFamily] = useState("SimSun");
  const [fontSize, setFontSize] = useState(16);
  const [actorHandleOffset, setActorHandleOffset] = useState(40);
  const nodeTypes = { actor: ActorNode };

  const renderPreview = useCallback(
    (text: string) => {
      const parsed = parseUseCaseInput(text);
      const { moduleSize, functionSize } = normalizeEllipseSizes(moduleEllipseSize, functionEllipseSize);
      const graph = buildUseCaseGraph(
        parsed,
        moduleSize,
        functionSize,
        functionGap,
        unifiedFunctionWidth,
        actorIconStyle,
        fontFamily,
        fontSize,
        actorHandleOffset,
        usecaseGap,
        showFunctions
      );

      setNodes(graph.nodes);
      setEdges(graph.edges);
      setErrorMessage("");
    },
    [moduleEllipseSize, functionEllipseSize, functionGap, unifiedFunctionWidth, actorIconStyle, fontFamily, fontSize, actorHandleOffset, usecaseGap, showFunctions]
  );

  const handleGenerate = () => {
    try {
      renderPreview(inputText);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "生成失败");
    }
  };

  const handleBeautyLayout = () => {
    setModuleEllipseSize({ width: 188, height: 88 });
    setFunctionEllipseSize({ width: 122, height: 33 });
    setUsecaseGap(180);
    setActorHandleOffset(40);
  };

  const handleCompactLayout = () => {
    setModuleEllipseSize({ width: 120, height: 40 });
    setFunctionEllipseSize({ width: 80, height: 25 });
    setUsecaseGap(60);
    setActorHandleOffset(20);
  };

  const handleReset = () => {
    setInputText(defaultUseCaseText);
    setModuleEllipseSize({ width: 188, height: 88 });
    setFunctionEllipseSize({ width: 122, height: 33 });
    setFunctionGap(5);
    setUsecaseGap(180);
    setUnifiedFunctionWidth(true);
    setShowFunctions(true);
    setActorIconStyle("drawio");
    setFontFamily("SimSun");
    setFontSize(16);
    setActorHandleOffset(40);
    setErrorMessage("");
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        renderPreview(inputText);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "预览失败");
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    inputText,
    renderPreview,
    moduleEllipseSize,
    functionEllipseSize,
    functionGap,
    usecaseGap,
    unifiedFunctionWidth,
    showFunctions,
    actorIconStyle,
    fontFamily,
    fontSize,
    actorHandleOffset
  ]);

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("usecase-export-target");
    if (!target) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#ffffff",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `用例图-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  return (
    <>
      <header className="toolbar">
        <div className="brand">用例图生成器</div>
        <div className="toolbar-actions">
          <button type="button" onClick={handleBeautyLayout}>
            一键美化
          </button>
          <button type="button" onClick={handleCompactLayout}>
            一键紧凑排版
          </button>
          <button type="button" onClick={handleGenerate}>
            生成用例图
          </button>
          <button type="button" onClick={handleReset}>
            恢复示例
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!nodes.length}>
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <h2>约定化输入（JSON）</h2>
          <textarea
            className="code-input"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            spellCheck={false}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" }}>
            {/* 1. 字体与大小 */}
            <div className="style-panel" style={{ marginTop: "0", paddingTop: "0", borderTop: "none" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600 }}>字体设置</h3>
              <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                <label style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>默认字体</span>
                  <select
                    value={fontFamily}
                    onChange={(event) => setFontFamily(event.target.value)}
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", minHeight: "30px", boxSizing: "border-box" }}
                  >
                    <option value="SimSun">宋体 (SimSun)</option>
                    <option value="SimHei">黑体 (SimHei)</option>
                    <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                  </select>
                </label>
                <label style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>字体大小</span>
                  <select
                    value={fontSize}
                    onChange={(event) => setFontSize(Number(event.target.value))}
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", minHeight: "30px", boxSizing: "border-box" }}
                  >
                    <option value={22}>三号 (22px)</option>
                    <option value={20}>小三 (20px)</option>
                    <option value={18}>四号 (18px)</option>
                    <option value={16}>小四 (16px)</option>
                    <option value={14}>五号 (14px)</option>
                  </select>
                </label>
              </div>
            </div>

            {/* 2. 参与者设置 */}
            <div className="style-panel">
              <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600 }}>参与者设置</h3>
              <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                <label style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>参与者图标</span>
                  <select
                    value={actorIconStyle}
                    onChange={(event) => setActorIconStyle(event.target.value as "drawio" | "visio")}
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", minHeight: "30px", boxSizing: "border-box" }}
                  >
                    <option value="drawio">Draw.io 风格</option>
                    <option value="visio">Visio 风格</option>
                  </select>
                </label>
                <label style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>连接点位置 (px)</span>
                  <input
                    type="number"
                    list="uc-offset-presets"
                    value={actorHandleOffset}
                    onChange={(event) => setActorHandleOffset(event.target.value === "" ? 0 : Number(event.target.value))}
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", minHeight: "30px", boxSizing: "border-box" }}
                  />
                </label>
              </div>
            </div>

            {/* 3. 模块设置 */}
            <div className="style-panel">
              <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600 }}>模块与布局</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>模块椭圆宽</span>
                  <input
                    type="number"
                    list="uc-module-width-presets"
                    value={moduleEllipseSize.width || ""}
                    onChange={(event) =>
                      setModuleEllipseSize((prev) => ({ ...prev, width: event.target.value === "" ? 0 : Number(event.target.value) }))
                    }
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                  />
                  <span style={{ color: "#4b5563" }}>px</span>
                </label>
                <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>模块椭圆高</span>
                  <input
                    type="number"
                    list="uc-module-height-presets"
                    value={moduleEllipseSize.height || ""}
                    onChange={(event) =>
                      setModuleEllipseSize((prev) => ({ ...prev, height: event.target.value === "" ? 0 : Number(event.target.value) }))
                    }
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                  />
                  <span style={{ color: "#4b5563" }}>px</span>
                </label>
                <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>用例纵向间隔</span>
                  <input
                    type="number"
                    value={usecaseGap}
                    onChange={(event) => setUsecaseGap(event.target.value === "" ? 0 : Number(event.target.value))}
                    style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                  />
                  <span style={{ color: "#4b5563" }}>px</span>
                </label>
              </div>
            </div>

            {/* 4. 功能节点设置 */}
            <div className="style-panel">
              <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600 }}>功能节点设置</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label className="checkbox-label" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", cursor: "pointer", margin: "4px 0" }}>
                  <input
                    type="checkbox"
                    checked={showFunctions}
                    onChange={(event) => setShowFunctions(event.target.checked)}
                    style={{ width: "16px", height: "16px", cursor: "pointer" }}
                  />
                  <span style={{ color: "#4b5563" }}>显示功能节点</span>
                </label>
                
                {showFunctions && (
                  <>
                    <label className="checkbox-label" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", cursor: "pointer", margin: "4px 0" }}>
                      <input
                        type="checkbox"
                        checked={unifiedFunctionWidth}
                        onChange={(event) => setUnifiedFunctionWidth(event.target.checked)}
                        style={{ width: "16px", height: "16px", cursor: "pointer" }}
                      />
                      <span style={{ color: "#4b5563" }}>统一功能项宽度</span>
                    </label>
                    <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                      <span style={{ color: "#4b5563" }}>功能点上限宽</span>
                      <input
                        type="number"
                        list="uc-func-width-presets"
                        value={functionEllipseSize.width || ""}
                        onChange={(event) =>
                          setFunctionEllipseSize((prev) => ({ ...prev, width: event.target.value === "" ? 0 : Number(event.target.value) }))
                        }
                        style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                      />
                      <span style={{ color: "#4b5563" }}>px</span>
                    </label>
                    <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                      <span style={{ color: "#4b5563" }}>功能点上限高</span>
                      <input
                        type="number"
                        list="uc-func-height-presets"
                        value={functionEllipseSize.height || ""}
                        onChange={(event) =>
                          setFunctionEllipseSize((prev) => ({ ...prev, height: event.target.value === "" ? 0 : Number(event.target.value) }))
                        }
                        style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                      />
                      <span style={{ color: "#4b5563" }}>px</span>
                    </label>
                    <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                      <span style={{ color: "#4b5563" }}>功能项间隔</span>
                      <input
                        type="number"
                        list="uc-gap-presets"
                        value={functionGap}
                        onChange={(event) => setFunctionGap(event.target.value === "" ? 0 : Number(event.target.value))}
                        style={{ width: "100%", padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db", boxSizing: "border-box" }}
                      />
                      <span style={{ color: "#4b5563" }}>px</span>
                    </label>
                  </>
                )}
              </div>
            </div>
          </div>
          <p className="usecase-tip">输入结构：actors[].modules[].functions[]；系统会自动生成 参与者-模块 关联线 和 模块-功能点 &lt;&lt;include&gt;&gt; 关系线。</p>
          <p className="usecase-tip">节点椭圆按文字自适应（不换行）；滑块控制椭圆尺寸上限；支持统一宽度设定。</p>
          <p className="usecase-tip">约束：功能点椭圆宽高始终小于其所属模块椭圆宽高。</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <datalist id="uc-module-width-presets">
            <option value="120" />
            <option value="150" />
            <option value="188" />
            <option value="200" />
            <option value="220" />
          </datalist>
          <datalist id="uc-module-height-presets">
            <option value="60" />
            <option value="80" />
            <option value="88" />
            <option value="100" />
            <option value="120" />
          </datalist>
          <datalist id="uc-gap-presets">
            <option value="0" />
            <option value="5" />
            <option value="10" />
            <option value="15" />
            <option value="20" />
          </datalist>
          <datalist id="uc-offset-presets">
            <option value="20" />
            <option value="30" />
            <option value="40" />
            <option value="50" />
            <option value="60" />
          </datalist>

          <datalist id="uc-func-width-presets">
            <option value="80" />
            <option value="100" />
            <option value="122" />
            <option value="140" />
            <option value="160" />
          </datalist>
          <datalist id="uc-func-height-presets">
            <option value="25" />
            <option value="30" />
            <option value="33" />
            <option value="40" />
            <option value="50" />
          </datalist>
        </section>

        <section className="canvas-panel usecase-canvas-panel" id="usecase-export-target">
          <ReactFlow nodes={nodes} edges={edges} fitView onNodesChange={handleNodesChange} nodeTypes={nodeTypes}>
            <Controls />
          </ReactFlow>
        </section>
      </section>
    </>
  );
};
