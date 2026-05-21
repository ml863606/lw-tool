import { useCallback, useMemo, useState } from "react";
import { toPng } from "html-to-image";
import {
  Controls,
  Edge,
  Handle,
  Node,
  NodeChange,
  NodeProps,
  Position,
  ReactFlow,
  applyNodeChanges
} from "reactflow";
import { parseMySqlDdlToErGraph } from "../core/er/ddlParser";
import { ErGraph } from "../types/er";

type ErNodeData = {
  label: string;
  kind: "entity" | "attribute" | "relationship";
  isKey?: boolean;
};

type LayoutMode = "compact" | "sparse";

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Side = "top" | "right" | "bottom" | "left";
type StartSide = Side;

type SidePlacement = {
  side: Side;
  slotIndex: number;
  slotCount: number;
};

const ENTITY_WIDTH = 180;
const ENTITY_HEIGHT = 70;
const ATTRIBUTE_WIDTH = 168;
const ATTRIBUTE_HEIGHT = 74;

const defaultSql = `CREATE TABLE \`department\` (
  \`id\` bigint NOT NULL AUTO_INCREMENT COMMENT '部门ID',
  \`name\` varchar(64) NOT NULL COMMENT '部门名称',
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门表';

CREATE TABLE \`user_account\` (
  \`id\` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  \`dept_id\` bigint DEFAULT NULL COMMENT '部门ID',
  \`username\` varchar(64) NOT NULL COMMENT '用户名',
  PRIMARY KEY (\`id\`),
  CONSTRAINT \`fk_user_dept\` FOREIGN KEY (\`dept_id\`) REFERENCES \`department\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';`;

const EntityNode = ({ data }: NodeProps<ErNodeData>) => {
  return (
    <div className="er-entity-node">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <span>{data.label}</span>
    </div>
  );
};

const DebugRectNode = () => {
  return <div className="er-debug-rect" />;
};

const AttributeNode = ({ data }: NodeProps<ErNodeData>) => {
  return (
    <div className="er-attribute-node">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <span className={data.isKey ? "er-attribute-key" : undefined}>{data.label}</span>
    </div>
  );
};

const RelationshipNode = ({ data }: NodeProps<ErNodeData>) => {
  return (
    <div className="er-relationship-shell" style={{ width: "100%", height: "100%", position: "relative" }}>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      
      <div style={{ position: "absolute", inset: 0 }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ display: "block" }}>
          <polygon points="50,0 100,50 50,100 0,50" fill="#ffffff" stroke="#111827" strokeWidth="2" />
        </svg>
      </div>
      
      <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: "10px" }}>
        <span style={{ fontSize: "12px", textAlign: "center", color: "#111827", wordBreak: "break-all" }}>{data.label}</span>
      </div>
    </div>
  );
};

const overlaps = (a: Rect, b: Rect, padding = 0): boolean => {
  return !(
    a.x + a.width + padding <= b.x ||
    b.x + b.width + padding <= a.x ||
    a.y + a.height + padding <= b.y ||
    b.y + b.height + padding <= a.y
  );
};

const snap = (value: number, grid = 10): number => Math.round(value / grid) * grid;

const findFreeRect = (initialRect: Rect, occupiedRects: Rect[], step: number): Rect => {
  const offsets: Array<[number, number]> = [[0, 0]];
  for (let ring = 1; ring <= 80; ring += 1) {
    offsets.push([ring, 0], [-ring, 0], [0, ring], [0, -ring], [ring, ring], [-ring, ring], [ring, -ring], [-ring, -ring]);
  }

  for (const [dx, dy] of offsets) {
    const candidate: Rect = {
      ...initialRect,
      x: Math.max(40, snap(initialRect.x + dx * step)),
      y: Math.max(40, snap(initialRect.y + dy * step))
    };

    const hasOverlap = occupiedRects.some((rect) => overlaps(candidate, rect, 8));
    if (!hasOverlap) {
      return candidate;
    }
  }

  return {
    ...initialRect,
    x: Math.max(40, snap(initialRect.x)),
    y: Math.max(40, snap(initialRect.y))
  };
};

const rotateSides = (startSide: StartSide): Side[] => {
  const clockwise: Side[] = ["top", "right", "bottom", "left"];
  const startIndex = clockwise.indexOf(startSide);
  return [...clockwise.slice(startIndex), ...clockwise.slice(0, startIndex)];
};

const distributeEntityToSides = (entityCount: number, startSide: StartSide): SidePlacement[] => {
  const base = Math.floor(entityCount / 4);
  const remainder = entityCount % 4;
  const counts = [base, base, base, base];
  for (let index = 0; index < remainder; index += 1) {
    counts[index] += 1;
  }

  const sides = rotateSides(startSide);
  const placements: SidePlacement[] = [];
  sides.forEach((side, sideIndex) => {
    for (let slotIndex = 0; slotIndex < counts[sideIndex]; slotIndex += 1) {
      placements.push({
        side,
        slotIndex,
        slotCount: counts[sideIndex]
      });
    }
  });

  return placements;
};

const calculateEntityAnchor = (
  placement: SidePlacement,
  frame: { x: number; y: number; width: number; height: number }
): { centerX: number; centerY: number } => {
  const { side, slotIndex, slotCount } = placement;

  if (side === "top") {
    const centerX = slotCount <= 1 ? frame.x + frame.width / 2 : frame.x + (frame.width / (slotCount - 1)) * slotIndex;
    return { centerX, centerY: frame.y };
  }

  if (side === "bottom") {
    const centerX = slotCount <= 1 ? frame.x + frame.width / 2 : frame.x + (frame.width / (slotCount - 1)) * slotIndex;
    return { centerX, centerY: frame.y + frame.height };
  }

  if (side === "right") {
    const centerY = slotCount <= 1 ? frame.y + frame.height / 2 : frame.y + (frame.height / (slotCount + 1)) * (slotIndex + 1);
    return { centerX: frame.x + frame.width, centerY };
  }

  const centerY = slotCount <= 1 ? frame.y + frame.height / 2 : frame.y + (frame.height / (slotCount + 1)) * (slotIndex + 1);
  return { centerX: frame.x, centerY };
};

const graphToFlow = (
  graph: ErGraph,
  mode: LayoutMode,
  startSide: StartSide,
  showCollisionDebug: boolean,
  relationWidth: number,
  relationHeight: number,
  relationOffset: number,
  entityGapX: number,
  entityGapY: number,
  attributeOffset: number
): { nodes: Node<ErNodeData>[]; edges: Edge[] } => {
  const attributeLaneGap = mode === "compact" ? 92 : 112;
  const attributeSearchStep = mode === "compact" ? 24 : 32;
  const relationSearchStep = mode === "compact" ? 36 : 52;
  const nodes: Node<ErNodeData>[] = [];
  const edges: Edge[] = [];

  const entityCenterById = new Map<string, { x: number; y: number }>();
  const entitySideById = new Map<string, Side>();
  const entityById = new Map(graph.entities.map((entity) => [entity.id, entity]));
  const occupiedRects: Rect[] = [];

  const placements = distributeEntityToSides(graph.entities.length, startSide);
  const sideCounts = {
    top: placements.filter((item) => item.side === "top").length,
    right: placements.filter((item) => item.side === "right").length,
    bottom: placements.filter((item) => item.side === "bottom").length,
    left: placements.filter((item) => item.side === "left").length
  };

  const frame = {
    x: 320,
    y: 260,
    width: Math.max(2, Math.max(sideCounts.top, sideCounts.bottom)) * entityGapX,
    height: Math.max(2, Math.max(sideCounts.left, sideCounts.right)) * entityGapY
  };

  graph.entities.forEach((entity, index) => {
    const placement = placements[index] ?? { side: "top" as const, slotIndex: 0, slotCount: 1 };
    const anchor = calculateEntityAnchor(placement, frame);
    const entityX = snap(anchor.centerX - ENTITY_WIDTH / 2);
    const entityY = snap(anchor.centerY - ENTITY_HEIGHT / 2);

    entityCenterById.set(entity.id, {
      x: entityX + ENTITY_WIDTH / 2,
      y: entityY + ENTITY_HEIGHT / 2
    });
    entitySideById.set(entity.id, placement.side);

    nodes.push({
      id: entity.id,
      type: "entity",
      position: { x: entityX, y: entityY },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      data: {
        label: entity.tableComment?.trim() || entity.tableName,
        kind: "entity"
      },
      style: {
        width: ENTITY_WIDTH,
        height: ENTITY_HEIGHT
      }
    });

    occupiedRects.push({
      x: entityX,
      y: entityY,
      width: ENTITY_WIDTH,
      height: ENTITY_HEIGHT
    });

    const side = placement.side;
    const horizontalDir = side === "right" ? 1 : side === "left" ? -1 : 0;
    const verticalDir = side === "bottom" ? 1 : side === "top" ? -1 : 0;
    const laneStart = ((entity.fields.length - 1) * attributeLaneGap) / 2;
    entity.fields.forEach((field, fieldIndex) => {
      const laneOffset = fieldIndex * attributeLaneGap - laneStart;
      const attrNodeId = `${entity.id}-attr-${field.name}`;

      let preferredRect: Rect;
      if (horizontalDir !== 0) {
        const centerX = entityX + ENTITY_WIDTH / 2 + horizontalDir * (ENTITY_WIDTH / 2 + attributeOffset + ATTRIBUTE_WIDTH / 2);
        const centerY = entityY + ENTITY_HEIGHT / 2 + laneOffset;
        preferredRect = {
          x: centerX - ATTRIBUTE_WIDTH / 2,
          y: centerY - ATTRIBUTE_HEIGHT / 2,
          width: ATTRIBUTE_WIDTH,
          height: ATTRIBUTE_HEIGHT
        };
      } else {
        const centerX = entityX + ENTITY_WIDTH / 2 + laneOffset;
        const centerY = entityY + ENTITY_HEIGHT / 2 + verticalDir * (ENTITY_HEIGHT / 2 + attributeOffset + ATTRIBUTE_HEIGHT / 2);
        preferredRect = {
          x: centerX - ATTRIBUTE_WIDTH / 2,
          y: centerY - ATTRIBUTE_HEIGHT / 2,
          width: ATTRIBUTE_WIDTH,
          height: ATTRIBUTE_HEIGHT
        };
      }

      const attrRect = findFreeRect(preferredRect, occupiedRects, attributeSearchStep);

      nodes.push({
        id: attrNodeId,
        type: "attribute",
        position: { x: attrRect.x, y: attrRect.y },
        sourcePosition:
          horizontalDir < 0 ? Position.Right : horizontalDir > 0 ? Position.Left : verticalDir < 0 ? Position.Bottom : Position.Top,
        targetPosition:
          horizontalDir < 0 ? Position.Right : horizontalDir > 0 ? Position.Left : verticalDir < 0 ? Position.Bottom : Position.Top,
        data: {
          label: field.comment?.trim() || field.name,
          kind: "attribute",
          isKey: field.isPrimaryKey
        },
        style: {
          width: ATTRIBUTE_WIDTH,
          height: ATTRIBUTE_HEIGHT
        }
      });

      occupiedRects.push({
        x: attrRect.x,
        y: attrRect.y,
        width: ATTRIBUTE_WIDTH,
        height: ATTRIBUTE_HEIGHT
      });

      edges.push({
        id: `${entity.id}-edge-${attrNodeId}`,
        source: entity.id,
        target: attrNodeId,
        type: "straight",
        style: {
          stroke: "#111827",
          strokeWidth: 1.3
        }
      });
    });
  });

  graph.relations.forEach((relation, relationIndex) => {
    const fromCenter = entityCenterById.get(relation.fromEntityId);
    const toCenter = entityCenterById.get(relation.toEntityId);
    const fromEntity = entityById.get(relation.fromEntityId);
    const fromSide = entitySideById.get(relation.fromEntityId);
    const toSide = entitySideById.get(relation.toEntityId);

    if (!fromCenter || !toCenter || !fromSide || !toSide) {
      return;
    }

    const relationLabel = relation.fromFieldNames
      .map((fieldName) => fromEntity?.fields.find((field) => field.name === fieldName)?.comment?.trim() || fieldName)
      .join("、");

    const relationshipNodeId = `relationship-${relation.id}`;
    const preferredCenterX = (fromCenter.x + toCenter.x) / 2 + (fromSide === "left" ? -relationOffset : fromSide === "right" ? relationOffset : 0);
    const preferredCenterY = (fromCenter.y + toCenter.y) / 2 + (toSide === "top" ? -relationOffset : toSide === "bottom" ? relationOffset : 0);
    const initialRelationRect: Rect = {
      x: preferredCenterX - relationWidth / 2,
      y: preferredCenterY - relationHeight / 2 + relationIndex * 4,
      width: relationWidth,
      height: relationHeight
    };
    const relationRect = findFreeRect(initialRelationRect, occupiedRects, relationSearchStep);

    nodes.push({
      id: relationshipNodeId,
      type: "relationship",
      position: { x: relationRect.x, y: relationRect.y },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      data: {
        label: relationLabel,
        kind: "relationship"
      },
      style: {
        width: relationWidth,
        height: relationHeight
      }
    });

    occupiedRects.push(relationRect);

    edges.push({
      id: `rel-link-${relation.id}-from`,
      source: relation.fromEntityId,
      target: relationshipNodeId,
      type: "straight",
      style: {
        stroke: "#111827",
        strokeWidth: 1.5
      },
      label: "N",
      labelStyle: {
        fill: "#111827",
        fontSize: 11
      }
    });

    edges.push({
      id: `rel-link-${relation.id}-to`,
      source: relationshipNodeId,
      target: relation.toEntityId,
      type: "straight",
      style: {
        stroke: "#111827",
        strokeWidth: 1.5
      },
      label: "1",
      labelStyle: {
        fill: "#111827",
        fontSize: 11
      }
    });
  });

  if (showCollisionDebug) {
    occupiedRects.forEach((rect, index) => {
      nodes.push({
        id: `debug-rect-${index}`,
        type: "debug",
        position: { x: rect.x, y: rect.y },
        data: {
          label: "",
          kind: "entity"
        },
        selectable: false,
        draggable: false,
        style: {
          width: rect.width,
          height: rect.height
        }
      });
    });
  }

  return { nodes, edges };
};

export const ErGenerator = () => {
  const [sqlText, setSqlText] = useState(defaultSql);
  const [nodes, setNodes] = useState<Node<ErNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("compact");
  const [startSide, setStartSide] = useState<StartSide>("top");
  const [showCollisionDebug, setShowCollisionDebug] = useState(false);

  // Relationship styling and lengths configuration states
  const [relationWidth, setRelationWidth] = useState(110);
  const [relationHeight, setRelationHeight] = useState(70);
  const [relationOffset, setRelationOffset] = useState(40);
  const [entityGapX, setEntityGapX] = useState(440);
  const [entityGapY, setEntityGapY] = useState(300);
  const [attributeOffset, setAttributeOffset] = useState(150);

  const hasResult = nodes.length > 0;
  const nodeTypes = useMemo(
    () => ({
      entity: EntityNode,
      attribute: AttributeNode,
      relationship: RelationshipNode,
      debug: DebugRectNode
    }),
    []
  );

  const generateFlow = useCallback((
    inputSql: string,
    mode: LayoutMode,
    side: StartSide,
    showDebug: boolean,
    relW: number,
    relH: number,
    relOff: number,
    gapX: number,
    gapY: number,
    attrOff: number
  ) => {
    const graph = parseMySqlDdlToErGraph(inputSql);
    return graphToFlow(graph, mode, side, showDebug, relW, relH, relOff, gapX, gapY, attrOff);
  }, []);

  const handleGenerate = () => {
    try {
      const flow = generateFlow(
        sqlText,
        layoutMode,
        startSide,
        showCollisionDebug,
        relationWidth,
        relationHeight,
        relationOffset,
        entityGapX,
        entityGapY,
        attributeOffset
      );
      setNodes(flow.nodes);
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setNodes([]);
      setEdges([]);
      setErrorMessage(error instanceof Error ? error.message : "ER 图生成失败");
    }
  };

  const handleBeautify = () => {
    try {
      const flow = generateFlow(
        sqlText,
        layoutMode,
        startSide,
        showCollisionDebug,
        relationWidth,
        relationHeight,
        relationOffset,
        entityGapX,
        entityGapY,
        attributeOffset
      );
      setNodes(flow.nodes);
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "ER 图美化失败");
    }
  };

  const handleLayoutModeChange = (mode: LayoutMode) => {
    setLayoutMode(mode);
    if (mode === "compact") {
      setEntityGapX(440);
      setEntityGapY(300);
      setAttributeOffset(150);
    } else {
      setEntityGapX(560);
      setEntityGapY(380);
      setAttributeOffset(190);
    }
  };

  const handleResetStyles = () => {
    setRelationWidth(110);
    setRelationHeight(70);
    setRelationOffset(40);
    setEntityGapX(layoutMode === "compact" ? 440 : 560);
    setEntityGapY(layoutMode === "compact" ? 300 : 380);
    setAttributeOffset(layoutMode === "compact" ? 150 : 190);
  };

  const handleReset = () => {
    setSqlText(defaultSql);
    setNodes([]);
    setEdges([]);
    setErrorMessage("");
    handleResetStyles();
  };

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("er-export-target");
    if (!target) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#f3f4f6",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `ER图-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  return (
    <>
      <header className="toolbar">
        <div className="brand">ER 图生成器</div>
        <div className="toolbar-actions">
          <label>
            布局模式
            <select value={layoutMode} onChange={(event) => handleLayoutModeChange(event.target.value as LayoutMode)}>
              <option value="compact">紧凑矩阵</option>
              <option value="sparse">大图疏散</option>
            </select>
          </label>
          <label>
            起点边
            <select value={startSide} onChange={(event) => setStartSide(event.target.value as StartSide)}>
              <option value="top">上</option>
              <option value="right">右</option>
              <option value="bottom">下</option>
              <option value="left">左</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={showCollisionDebug}
              onChange={(event) => setShowCollisionDebug(event.target.checked)}
            />
            碰撞调试
          </label>
          <button type="button" onClick={handleGenerate}>
            生成 ER 图
          </button>
          <button type="button" onClick={handleReset}>
            恢复示例
          </button>
          <button type="button" onClick={handleBeautify} disabled={!hasResult}>
            一键美化
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!hasResult}>
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <h2>MySQL DDL 输入</h2>
          <textarea
            className="code-input sql-input"
            value={sqlText}
            onChange={(event) => setSqlText(event.target.value)}
            spellCheck={false}
          />
          <p className="usecase-tip">当前按 Chen ER 图渲染：实体（矩形）+ 属性（椭圆）+ 关系（菱形）。</p>
          <p className="usecase-tip">首版支持 CREATE TABLE 内显式 FOREIGN KEY 关系解析。</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="style-panel" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>图表及关系样式配置</h3>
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
                <span>关系菱形宽度 (px)</span>
                <input
                  type="number"
                  list="er-relation-width-presets"
                  min={50}
                  max={250}
                  value={relationWidth}
                  onChange={(e) => setRelationWidth(Math.max(50, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>关系菱形高度 (px)</span>
                <input
                  type="number"
                  list="er-relation-height-presets"
                  min={40}
                  max={200}
                  value={relationHeight}
                  onChange={(e) => setRelationHeight(Math.max(40, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>关系连线长度/偏置 (px)</span>
                <input
                  type="number"
                  list="er-relation-offset-presets"
                  min={0}
                  max={200}
                  value={relationOffset}
                  onChange={(e) => setRelationOffset(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体水平间距 (px)</span>
                <input
                  type="number"
                  list="er-entity-gap-x-presets"
                  min={200}
                  max={1000}
                  value={entityGapX}
                  onChange={(e) => setEntityGapX(Math.max(200, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体垂直间距 (px)</span>
                <input
                  type="number"
                  list="er-entity-gap-y-presets"
                  min={150}
                  max={800}
                  value={entityGapY}
                  onChange={(e) => setEntityGapY(Math.max(150, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性连线长度 (px)</span>
                <input
                  type="number"
                  list="er-attr-offset-presets"
                  min={50}
                  max={400}
                  value={attributeOffset}
                  onChange={(e) => setAttributeOffset(Math.max(50, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="canvas-panel er-canvas-panel" id="er-export-target">
          {hasResult ? (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodesChange={handleNodesChange}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={{ type: "straight" }}
              snapToGrid
              snapGrid={[10, 10]}
            >
              <Controls />
            </ReactFlow>
          ) : (
            <div className="er-placeholder">
              <p className="placeholder-hint">请先粘贴 MySQL DDL 并点击“生成 ER 图”。</p>
            </div>
          )}
        </section>
      </section>

      {/* Preset Datalists */}
      <datalist id="er-relation-width-presets">
        <option value="90" />
        <option value="110" />
        <option value="130" />
        <option value="150" />
      </datalist>
      <datalist id="er-relation-height-presets">
        <option value="50" />
        <option value="60" />
        <option value="70" />
        <option value="80" />
      </datalist>
      <datalist id="er-relation-offset-presets">
        <option value="20" />
        <option value="40" />
        <option value="60" />
        <option value="80" />
      </datalist>
      <datalist id="er-entity-gap-x-presets">
        <option value="350" />
        <option value="440" />
        <option value="560" />
        <option value="650" />
      </datalist>
      <datalist id="er-entity-gap-y-presets">
        <option value="250" />
        <option value="300" />
        <option value="380" />
        <option value="450" />
      </datalist>
      <datalist id="er-attr-offset-presets">
        <option value="120" />
        <option value="150" />
        <option value="190" />
        <option value="240" />
      </datalist>
    </>
  );
};
