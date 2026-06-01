import { useCallback, useEffect, useState, useMemo } from "react";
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

const IconSparkle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
  </svg>
);

const IconWand = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 4V2m0 14v-2M8 9H2m14 0h-2M13.7 6.3l-1.4-1.4M10.3 9.7l-1.4-1.4M13.7 9.7l-1.4 1.4M10.3 6.3l-1.4 1.4"/>
    <path d="M3 21l9-9"/>
  </svg>
);

const IconCompress = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3v4H4m16 0h-4V3M4 17h4v4m12-4h-4v4"/>
  </svg>
);

const IconReset = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
  </svg>
);

const IconPng = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>
);

const MODULE_MIN_SIZE: EllipseSize = { width: 100, height: 40 };
const FUNCTION_MIN_SIZE: EllipseSize = { width: 80, height: 20 };

const normalizeEllipseSizes = (
  moduleSize: EllipseSize,
  functionSize: EllipseSize
): { moduleSize: EllipseSize; functionSize: EllipseSize } => {
  const safeModule: EllipseSize = {
    width: Math.max(moduleSize.width, MODULE_MIN_SIZE.width),
    height: Math.max(moduleSize.height, MODULE_MIN_SIZE.height)
  };

  const safeFunction: EllipseSize = {
    width: Math.max(functionSize.width, FUNCTION_MIN_SIZE.width),
    height: Math.max(functionSize.height, FUNCTION_MIN_SIZE.height)
  };

  return {
    moduleSize: safeModule,
    functionSize: safeFunction
  };
};

const calcAdaptiveEllipseSize = (label: string, fontSize: number, minSize: EllipseSize): EllipseSize => {
  const textLength = Math.max(1, Array.from(label.trim()).length);
  const estimatedTextWidth = textLength * fontSize + 48;

  const width = Math.max(minSize.width, estimatedTextWidth);
  const height = Math.max(40, minSize.height);

  return {
    width,
    height
  };
};

const resolveEllipseSize = (
  baseSize: EllipseSize,
  textAdaptiveSize: EllipseSize,
  minSize: EllipseSize
): EllipseSize => ({
  width: Math.max(baseSize.width, textAdaptiveSize.width, minSize.width),
  height: Math.max(baseSize.height, textAdaptiveSize.height, minSize.height)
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

const ActorNode = ({ data }: NodeProps<{ label: string; iconStyle?: "drawio" | "visio"; fontFamily?: string; fontSize?: number; handleOffset?: number; labelGap?: number }>) => {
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
          marginTop: `${data?.labelGap !== undefined ? data.labelGap : 3}px`,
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

const updateUseCaseTree = (
  input: UseCaseInput,
  action: "add" | "edit" | "delete",
  targetPath: string,
  args: { name?: string; kind?: "actor" | "module" | "function" } = {}
): UseCaseInput => {
  const next = JSON.parse(JSON.stringify(input)) as UseCaseInput;
  const sysPath = next.system;

  if (sysPath === targetPath) {
    if (action === "edit") {
      next.system = args.name || next.system;
    } else if (action === "add") {
      next.actors.push({
        name: args.name || "新参与者",
        modules: []
      });
    }
    return next;
  }

  for (let i = 0; i < next.actors.length; i++) {
    const actor = next.actors[i];
    const actorPath = `${sysPath}/${actor.name}`;

    if (actorPath === targetPath) {
      if (action === "delete") {
        next.actors.splice(i, 1);
        return next;
      }
      if (action === "edit") {
        actor.name = args.name || actor.name;
        return next;
      }
      if (action === "add") {
        actor.modules.push({
          name: args.name || "新模块",
          functions: []
        });
        return next;
      }
    }

    for (let j = 0; j < actor.modules.length; j++) {
      const module = actor.modules[j];
      const modulePath = `${actorPath}/${module.name}`;

      if (modulePath === targetPath) {
        if (action === "delete") {
          actor.modules.splice(j, 1);
          return next;
        }
        if (action === "edit") {
          module.name = args.name || module.name;
          return next;
        }
        if (action === "add") {
          module.functions.push({
            name: args.name || "新功能"
          });
          return next;
        }
      }

      for (let k = 0; k < module.functions.length; k++) {
        const func = module.functions[k];
        const funcPath = `${modulePath}/${func.name}`;

        if (funcPath === targetPath) {
          if (action === "delete") {
            module.functions.splice(k, 1);
            return next;
          }
          if (action === "edit") {
            func.name = args.name || func.name;
            return next;
          }
        }
      }
    }
  }

  return next;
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
  actorLabelGap: number,
  usecaseGap: number,
  showFunctions: boolean,
  includeFontSize: number,
  collapsedModuleIds: string[]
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

  // Find max widths dynamically based on currently entered text contents
  let maxModuleWidth = MODULE_MIN_SIZE.width;
  centerUsecases.forEach((usecase) => {
    const textAdaptive = calcAdaptiveEllipseSize(usecase.name, fontSize, MODULE_MIN_SIZE);
    const adaptive = resolveEllipseSize(moduleSize, textAdaptive, MODULE_MIN_SIZE);
    maxModuleWidth = Math.max(maxModuleWidth, adaptive.width);
  });

  let maxFunctionWidth = FUNCTION_MIN_SIZE.width;
  if (showFunctions) {
    centerUsecases.forEach((usecase) => {
      usecase.functions.forEach((func) => {
        const textAdaptive = calcAdaptiveEllipseSize(func, fontSize, FUNCTION_MIN_SIZE);
        const adaptive = resolveEllipseSize(functionSize, textAdaptive, FUNCTION_MIN_SIZE);
        maxFunctionWidth = Math.max(maxFunctionWidth, adaptive.width);
      });
    });
  }

  // Dynamic X Coordinates (Center Alignments)
  const actorWidth = 90;
  const actorX = 64; // Actor X start
  const actorCenterX = actorX + actorWidth / 2; // 109
  
  // Gap between actor right boundary and module left boundary
  const actorModuleGap = 140;
  const centerX = actorCenterX + actorWidth / 2 + actorModuleGap + maxModuleWidth / 2;

  // Gap between module right boundary and function left boundary
  const moduleFunctionGap = 150;
  const rightX = centerX + maxModuleWidth / 2 + moduleFunctionGap + maxFunctionWidth / 2;

  const centerTop = 120;
  const centerGap = usecaseGap;

  const moduleNodeIdByName = new Map<string, string>();
  const moduleY = new Map<string, number>();
  const moduleEllipseSizeByName = new Map<string, EllipseSize>();
  const actorNodeIdByName = new Map<string, string>();
  const functionY = new Map<string, Map<number, number>>();

  // Pre-calculate fixed width if needed
  let fixedWidth: number | undefined;
  if (unifiedFunctionWidth) {
    let maxW = FUNCTION_MIN_SIZE.width;
    centerUsecases.forEach(m => {
      m.functions.forEach(f => {
        const size = calcAdaptiveEllipseSize(f, fontSize, FUNCTION_MIN_SIZE);
        const resolved = resolveEllipseSize(functionSize, size, FUNCTION_MIN_SIZE);
        maxW = Math.max(maxW, resolved.width);
      });
    });
    fixedWidth = maxW;
  }

  // Calculate sizes and Y-positions to avoid overlaps & crossing
  let currentY = centerTop;
  const funcStep = 80 + functionGap;

  centerUsecases.forEach((usecase, index) => {
    const nodeId = `module-${index}`;
    const isCollapsed = collapsedModuleIds.includes(nodeId);
    const hasVisibleFunctions = showFunctions && usecase.functions.length > 0 && !isCollapsed;

    const textAdaptiveModuleSize = calcAdaptiveEllipseSize(usecase.name, fontSize, MODULE_MIN_SIZE);
    const adaptiveModuleSize = resolveEllipseSize(moduleSize, textAdaptiveModuleSize, MODULE_MIN_SIZE);
    moduleEllipseSizeByName.set(usecase.name, adaptiveModuleSize);

    if (hasVisibleFunctions) {
      const n = usecase.functions.length;
      const funcPositions = new Map<number, number>();
      for (let j = 0; j < n; j++) {
        funcPositions.set(j, currentY + j * funcStep);
      }
      functionY.set(usecase.name, funcPositions);

      // Centered alignment: Align module node center vertically with the functions' center
      const funcCenterY = currentY + ((n - 1) * funcStep) / 2;
      const moduleHeight = adaptiveModuleSize.height;
      const functionHeight = functionSize.height;
      const moduleYVal = funcCenterY + (functionHeight - moduleHeight) / 2;
      moduleY.set(usecase.name, moduleYVal);

      // Spacing between different module groups: scale with usecaseGap (minimum 30px)
      const groupGap = Math.max(30, usecaseGap * 0.5);
      currentY = currentY + n * funcStep + groupGap;
    } else {
      // No functions, showFunctions is false, or collapsed
      moduleY.set(usecase.name, currentY);
      currentY += usecaseGap;
    }
  });

  centerUsecases.forEach((usecase, index) => {
    const nodeId = `module-${index}`;
    const y = moduleY.get(usecase.name) ?? centerTop;
    const adaptiveModuleSize = moduleEllipseSizeByName.get(usecase.name) ?? moduleSize;
    const displayLabel = usecase.name;

    moduleNodeIdByName.set(usecase.name, nodeId);

    nodes.push({
      id: nodeId,
      position: { x: centerX - adaptiveModuleSize.width / 2, y },
      data: { label: displayLabel },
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
    centerUsecases.forEach((module, index) => {
      const nodeId = `module-${index}`;
      const isCollapsed = collapsedModuleIds.includes(nodeId);
      if (isCollapsed) return;

      const funcPositions = functionY.get(module.name);

      module.functions.forEach((functionName, functionIndex) => {
        const y = funcPositions?.get(functionIndex) ?? centerTop;
        const nodeId = `function-${module.name}-${functionIndex}`;
        const textAdaptiveFunctionSize = calcAdaptiveEllipseSize(functionName, fontSize, FUNCTION_MIN_SIZE);
        const adaptiveFunctionSize = resolveEllipseSize(
          functionSize,
          textAdaptiveFunctionSize,
          FUNCTION_MIN_SIZE
        );

        const finalWidth = fixedWidth ?? adaptiveFunctionSize.width;

        nodes.push({
          id: nodeId,
          position: { x: rightX - finalWidth / 2, y },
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
              fontSize: includeFontSize,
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

    let actorY = centerTop + index * centerGap;
    if (relationTargets.length) {
      let sumCenterY = 0;
      relationTargets.forEach((moduleName) => {
        const mY = moduleY.get(moduleName) ?? centerTop;
        const mSize = moduleEllipseSizeByName.get(moduleName) ?? moduleSize;
        sumCenterY += mY + mSize.height / 2;
      });
      const avgCenterY = sumCenterY / relationTargets.length;
      actorY = avgCenterY - actorHandleOffset;
    }

    actorNodeIdByName.set(actor.actorName, nodeId);

    nodes.push({
      id: nodeId,
      type: "actor",
      position: {
        x: 64,
        y: actorY
      },
      data: { label: actor.actorName, iconStyle: actorIconStyle, fontFamily, fontSize, handleOffset: actorHandleOffset, labelGap: actorLabelGap },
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
  const [editorTab, setEditorTab] = useState<"code" | "outline">("code");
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
  const [actorLabelGap, setActorLabelGap] = useState(3);
  const [includeFontSize, setIncludeFontSize] = useState(12);
  const [collapsedModuleIds, setCollapsedModuleIds] = useState<string[]>([]);
  const nodeTypes = { actor: ActorNode };

  // Resizing sidebar & outline interaction states
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(360);
  const [isResizing, setIsResizing] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(360);

  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [collapsedNodePaths, setCollapsedNodePaths] = useState<string[]>([]);

  const parsed = useMemo(() => {
    try {
      return parseUseCaseInput(inputText);
    } catch {
      return null;
    }
  }, [inputText]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    setStartX(e.clientX);
    setStartWidth(width);
  };

  useEffect(() => {
    if (!isResizing) return;

    const doResize = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const newWidth = Math.max(280, Math.min(800, startWidth + deltaX));
      setWidth(newWidth);
    };

    const stopResize = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", doResize);
    window.addEventListener("mouseup", stopResize);

    return () => {
      window.removeEventListener("mousemove", doResize);
      window.removeEventListener("mouseup", stopResize);
    };
  }, [isResizing, startX, startWidth]);

  const commitEdit = (path: string) => {
    const cleanedValue = editingValue.replace(/\//g, "").trim();
    if (!cleanedValue) {
      setEditingPath(null);
      return;
    }
    if (!parsed) return;
    try {
      const updated = updateUseCaseTree(parsed, "edit", path, { name: cleanedValue });
      setInputText(JSON.stringify(updated, null, 2));
    } catch (e) {
      console.error(e);
    }
    setEditingPath(null);
  };

  const handleDelete = (path: string) => {
    if (!parsed) return;
    try {
      const updated = updateUseCaseTree(parsed, "delete", path);
      setInputText(JSON.stringify(updated, null, 2));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = (parentPath: string, kind: "actor" | "module" | "function") => {
    if (!parsed) return;
    try {
      const defaultName = kind === "actor" ? "新参与者" : kind === "module" ? "新模块" : "新功能";
      const updated = updateUseCaseTree(parsed, "add", parentPath, { name: defaultName, kind });
      setInputText(JSON.stringify(updated, null, 2));
      const newPath = `${parentPath}/${defaultName}`;
      setEditingPath(newPath);
      setEditingValue(defaultName);
      if (collapsedNodePaths.includes(parentPath)) {
        setCollapsedNodePaths(collapsedNodePaths.filter(p => p !== parentPath));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const renderOutline = () => {
    if (!parsed) {
      return (
        <div style={{ padding: "16px 8px", color: "#ef4444", fontSize: "13px", textAlign: "center" }}>
          ⚠️ JSON 格式错误，请先检查并修正源码。
        </div>
      );
    }

    const sysPath = parsed.system;
    const isEditingSystem = editingPath === sysPath;

    const renderInput = (path: string) => (
      <input
        type="text"
        className="outline-node-input"
        value={editingValue}
        onChange={(e) => setEditingValue(e.target.value)}
        onBlur={() => commitEdit(path)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commitEdit(path);
          } else if (e.key === "Escape") {
            setEditingPath(null);
          }
        }}
        autoFocus
        onClick={(e) => e.stopPropagation()}
      />
    );

    return (
      <div className="outline-tree-container">
        <div
          className="outline-system-title outline-node-row node-sys-name"
          onClick={(e) => {
            e.stopPropagation();
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setEditingPath(sysPath);
            setEditingValue(parsed.system);
          }}
        >
          <span style={{ marginRight: "6px" }}>🏢</span>
          {isEditingSystem ? (
            renderInput(sysPath)
          ) : (
            <span className="outline-node-name" style={{ fontWeight: 600 }}>系统: {parsed.system}</span>
          )}
          <div className="outline-actions" onClick={(e) => e.stopPropagation()}>
            {!isEditingSystem && (
              <button
                type="button"
                className="outline-action-btn"
                onClick={() => {
                  setEditingPath(sysPath);
                  setEditingValue(parsed.system);
                }}
                title="重命名"
              >
                ✏️
              </button>
            )}
            <button
              type="button"
              className="outline-action-btn"
              onClick={() => handleAdd(sysPath, "actor")}
              title="添加参与者"
            >
              ➕👤
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
          {parsed.actors.map((actor, actorIdx) => {
            const actorPath = `${sysPath}/${actor.name}`;
            const isEditingActor = editingPath === actorPath;

            return (
              <div key={actorIdx} className="outline-actor-item">
                <div
                  className="outline-module-header outline-node-row node-platform"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setEditingPath(actorPath);
                    setEditingValue(actor.name);
                  }}
                >
                  <span style={{ marginRight: "4px" }}>👤</span>
                  {isEditingActor ? (
                    renderInput(actorPath)
                  ) : (
                    <span className="outline-node-name" style={{ fontWeight: 500 }}>参与者: {actor.name}</span>
                  )}
                  <div className="outline-actions" onClick={(e) => e.stopPropagation()}>
                    {!isEditingActor && (
                      <button
                        type="button"
                        className="outline-action-btn"
                        onClick={() => {
                          setEditingPath(actorPath);
                          setEditingValue(actor.name);
                        }}
                        title="重命名"
                      >
                        ✏️
                      </button>
                    )}
                    <button
                      type="button"
                      className="outline-action-btn"
                      onClick={() => handleAdd(actorPath, "module")}
                      title="添加模块"
                    >
                      ➕📦
                    </button>
                    <button
                      type="button"
                      className="outline-action-btn delete"
                      onClick={() => handleDelete(actorPath)}
                      title="删除"
                    >
                      ❌
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px", paddingLeft: "10px" }}>
                  {actor.modules.map((module, modIdx) => {
                    const modulePath = `${actorPath}/${module.name}`;
                    const isCollapsed = collapsedNodePaths.includes(modulePath);
                    const isEditingModule = editingPath === modulePath;
                    const hasFunctions = module.functions.length > 0;

                    return (
                      <div key={modIdx} className="outline-module-item">
                        <div
                          className={`outline-module-header outline-node-row node-module ${isCollapsed ? "collapsed" : "expanded"}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCollapsedNodePaths(
                              isCollapsed
                                ? collapsedNodePaths.filter(p => p !== modulePath)
                                : [...collapsedNodePaths, modulePath]
                            );
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingPath(modulePath);
                            setEditingValue(module.name);
                          }}
                        >
                          <span style={{ display: "inline-block", transform: isCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", marginRight: "4px" }}>
                            ▼
                          </span>
                          <span style={{ marginRight: "4px" }}>📦</span>
                          {isEditingModule ? (
                            renderInput(modulePath)
                          ) : (
                            <span className="outline-node-name">模块: {module.name}</span>
                          )}
                          {hasFunctions && (
                            <span style={{ fontSize: "10px", color: isCollapsed ? "#991b1b" : "#1e3a8a", opacity: 0.6, marginLeft: "6px" }}>
                              ({module.functions.length} 个功能点)
                            </span>
                          )}
                          <div className="outline-actions" onClick={(e) => e.stopPropagation()}>
                            {!isEditingModule && (
                              <button
                                type="button"
                                className="outline-action-btn"
                                onClick={() => {
                                  setEditingPath(modulePath);
                                  setEditingValue(module.name);
                                }}
                                title="重命名"
                              >
                                ✏️
                              </button>
                            )}
                            <button
                              type="button"
                              className="outline-action-btn"
                              onClick={() => handleAdd(modulePath, "function")}
                              title="添加功能"
                            >
                              ➕📄
                            </button>
                            <button
                              type="button"
                              className="outline-action-btn delete"
                              onClick={() => handleDelete(modulePath)}
                              title="删除"
                            >
                              ❌
                            </button>
                          </div>
                        </div>

                        {!isCollapsed && hasFunctions && (
                          <div className="outline-function-list">
                            {module.functions.map((func, funcIdx) => {
                              const funcPath = `${modulePath}/${func.name}`;
                              const isEditingFunc = editingPath === funcPath;

                              return (
                                <div
                                  key={funcIdx}
                                  className="outline-function-item outline-node-row node-sub"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}
                                  onDoubleClick={(e) => {
                                    e.stopPropagation();
                                    setEditingPath(funcPath);
                                    setEditingValue(func.name);
                                  }}
                                >
                                  <span style={{ marginRight: "4px" }}>📄</span>
                                  {isEditingFunc ? (
                                    renderInput(funcPath)
                                  ) : (
                                    <span className="outline-node-name">{func.name}</span>
                                  )}
                                  <div className="outline-actions" onClick={(e) => e.stopPropagation()}>
                                    {!isEditingFunc && (
                                      <button
                                        type="button"
                                        className="outline-action-btn"
                                        onClick={() => {
                                          setEditingPath(funcPath);
                                          setEditingValue(func.name);
                                        }}
                                        title="重命名"
                                      >
                                        ✏️
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className="outline-action-btn delete"
                                      onClick={() => handleDelete(funcPath)}
                                      title="删除"
                                    >
                                      ❌
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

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
        actorLabelGap,
        usecaseGap,
        showFunctions,
        includeFontSize,
        collapsedModuleIds
      );

      setNodes(graph.nodes);
      setEdges(graph.edges);
      setErrorMessage("");
    },
    [moduleEllipseSize, functionEllipseSize, functionGap, unifiedFunctionWidth, actorIconStyle, fontFamily, fontSize, actorHandleOffset, actorLabelGap, usecaseGap, showFunctions, includeFontSize, collapsedModuleIds]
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
    setActorLabelGap(3);
  };

  const handleCompactLayout = () => {
    setModuleEllipseSize({ width: 120, height: 40 });
    setFunctionEllipseSize({ width: 80, height: 25 });
    setUsecaseGap(60);
    setActorHandleOffset(20);
    setActorLabelGap(2);
  };

  const handleReset = () => {
    setInputText(defaultUseCaseText);
    setEditorTab("code");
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
    setActorLabelGap(3);
    setIncludeFontSize(12);
    setCollapsedModuleIds([]);
    setErrorMessage("");
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(inputText);
      setInputText(JSON.stringify(parsed, null, 2));
      setErrorMessage("");
    } catch {
      setErrorMessage("JSON 格式错误，无法格式化");
    }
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
    actorHandleOffset,
    actorLabelGap,
    includeFontSize,
    collapsedModuleIds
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
    setNodes((prevNodes) => {
      const nextNodes = applyNodeChanges(changes, prevNodes);

      // Check if any position changes occurred on a module node
      const hasModuleDrag = changes.some(
        (c) => c.type === "position" && c.id.startsWith("module-")
      );

      if (!hasModuleDrag) {
        return nextNodes;
      }

      // Re-align the actors based on the new positions of the modules
      return nextNodes.map((node) => {
        if (node.type !== "actor") {
          return node;
        }

        // Find all edges connected to this actor
        const connectedEdges = edges.filter((e) => e.source === node.id);
        if (connectedEdges.length === 0) {
          return node;
        }

        // Find all connected modules and calculate their average center Y
        let totalY = 0;
        let count = 0;

        connectedEdges.forEach((edge) => {
          const targetModule = nextNodes.find((n) => n.id === edge.target);
          if (targetModule) {
            const mY = targetModule.position.y;
            const mH = typeof targetModule.style?.height === "number" ? targetModule.style.height : 88;
            totalY += mY + mH / 2;
            count++;
          }
        });

        if (count > 0) {
          const avgCenterY = totalY / count;
          const newY = avgCenterY - actorHandleOffset;
          return {
            ...node,
            position: {
              ...node.position,
              y: newY
            }
          };
        }

        return node;
      });
    });
  }, [edges, actorHandleOffset]);

  return (
    <>
      <header className="toolbar">
        <div className="brand">用例图生成器</div>
        <div className="toolbar-actions">
          <button type="button" onClick={handleBeautyLayout}>
            <IconWand />
            一键美化
          </button>
          <button type="button" onClick={handleCompactLayout}>
            <IconCompress />
            一键紧凑排版
          </button>
          <button type="button" onClick={handleGenerate}>
            <IconSparkle />
            生成用例图
          </button>
          <button type="button" onClick={handleReset}>
            <IconReset />
            恢复示例
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!nodes.length}>
            <IconPng />
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section
          className={`input-panel ${collapsed ? "collapsed" : ""}`}
          style={{
            width: collapsed ? 0 : `${width}px`,
            transition: isResizing ? "none" : "width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s ease, margin 0.3s ease, border-color 0.3s ease",
            position: "relative"
          }}
        >
          {!collapsed && (
            <div
              className="resizer-handle"
              onMouseDown={startResize}
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: "6px",
                cursor: "col-resize",
                zIndex: 110
              }}
            />
          )}
          <div className="input-panel-content">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <h2 style={{ margin: 0, fontSize: "16px" }}>约定化输入（JSON）</h2>
            {editorTab === "code" && (
              <button
                type="button"
                onClick={handleFormatJson}
                style={{
                  border: "1px solid #d1d5db",
                  background: "#f9fafb",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer"
                }}
              >
                格式化 JSON
              </button>
            )}
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid #e5e7eb", marginBottom: "12px" }}>
            <button
              type="button"
              onClick={() => setEditorTab("code")}
              style={{
                flex: 1,
                padding: "6px 8px",
                border: "none",
                borderBottom: editorTab === "code" ? "2px solid #111827" : "2px solid transparent",
                background: "transparent",
                fontWeight: editorTab === "code" ? "bold" : "normal",
                cursor: "pointer",
                fontSize: "13px",
                color: editorTab === "code" ? "#111827" : "#6b7280"
              }}
            >
              源码编辑 (JSON)
            </button>
            <button
              type="button"
              onClick={() => setEditorTab("outline")}
              style={{
                flex: 1,
                padding: "6px 8px",
                border: "none",
                borderBottom: editorTab === "outline" ? "2px solid #111827" : "2px solid transparent",
                background: "transparent",
                fontWeight: editorTab === "outline" ? "bold" : "normal",
                cursor: "pointer",
                fontSize: "13px",
                color: editorTab === "outline" ? "#111827" : "#6b7280"
              }}
            >
              结构大纲 (可折叠)
            </button>
          </div>

          {editorTab === "code" ? (
            <textarea
              className="code-input"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              spellCheck={false}
              style={{ minHeight: "260px" }}
            />
          ) : (
            renderOutline()
          )}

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
                <label style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px", fontSize: "12px" }}>
                  <span style={{ color: "#4b5563" }}>图标文字间隔 (px)</span>
                  <input
                    type="number"
                    value={actorLabelGap}
                    onChange={(event) => setActorLabelGap(event.target.value === "" ? 0 : Number(event.target.value))}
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
                    <label style={{ display: "grid", gridTemplateColumns: "100px 1fr 30px", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                      <span style={{ color: "#4b5563" }}>关系线字号</span>
                      <input
                        type="number"
                        value={includeFontSize}
                        onChange={(event) => setIncludeFontSize(event.target.value === "" ? 0 : Number(event.target.value))}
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
          </div>
        </section>
        <button
          type="button"
          className={`collapse-toggle-btn ${collapsed ? "collapsed" : ""}`}
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "展开面板" : "收缩面板"}
          style={{
            left: collapsed ? "12px" : `${width + 8}px`,
            transition: isResizing ? "none" : "left 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
          }}
        >
          {collapsed ? "▶" : "◀"}
        </button>

        <section className="canvas-panel usecase-canvas-panel" id="usecase-export-target">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            onNodesChange={handleNodesChange}
            nodeTypes={nodeTypes}
          >
            <Controls />
          </ReactFlow>
        </section>
      </section>
    </>
  );
};
