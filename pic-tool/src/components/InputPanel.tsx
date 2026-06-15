import { useState, ChangeEvent, useEffect } from "react";
import { NodeStyleConfig, defaultNodeStyle, ModuleTreeNode } from "../core/types";
import { parseModuleTree, moduleTreeToJSON } from "../core/parser";

type InputPanelProps = {
  value: string;
  onChange: (value: string) => void;
  errorMessage: string;
  nodeStyle: NodeStyleConfig;
  onNodeStyleChange: (next: NodeStyleConfig) => void;
  collapsedNodePaths: string[];
  onCollapsedNodePathsChange: (paths: string[]) => void;
  hiddenNodePaths?: string[];
  onHiddenNodePathsChange?: (paths: string[]) => void;
};

const updateTreeNode = (
  node: ModuleTreeNode,
  action: "add" | "edit" | "delete",
  targetPath: string,
  currentPath: string = "",
  args: { name?: string; kind?: "module" | "function" } = {}
): ModuleTreeNode | null => {
  const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;

  if (nodePath === targetPath) {
    if (action === "delete") {
      return null;
    }
    if (action === "edit") {
      return {
        ...node,
        name: args.name || node.name
      };
    }
    if (action === "add") {
      const newNode: ModuleTreeNode = {
        name: args.name || (args.kind === "module" ? "新模块" : "新功能"),
        kind: args.kind || "function",
        children: args.kind === "module" ? [] : undefined
      };
      return {
        ...node,
        children: [...(node.children || []), newNode]
      };
    }
  }

  if (node.children) {
    const updatedChildren = node.children
      .map(child => updateTreeNode(child, action, targetPath, nodePath, args))
      .filter((child): child is ModuleTreeNode => child !== null);
    return {
      ...node,
      children: updatedChildren
    };
  }

  return node;
};

export const InputPanel = ({
  value,
  onChange,
  errorMessage,
  nodeStyle,
  onNodeStyleChange,
  collapsedNodePaths,
  onCollapsedNodePathsChange,
  hiddenNodePaths = [],
  onHiddenNodePathsChange
}: InputPanelProps) => {
  const handleStyleFieldChange = (
    field: keyof NodeStyleConfig,
    rawValue: string,
    asNumber: boolean
  ) => {
    onNodeStyleChange({
      ...nodeStyle,
      [field]: asNumber ? Number(rawValue) : rawValue
    });
  };

  const [collapsed, setCollapsed] = useState(false);
  const [editorTab, setEditorTab] = useState<"code" | "outline">("code");
  const [stylePanelCollapsed, setStylePanelCollapsed] = useState(false);
  const [baseStyleCollapsed, setBaseStyleCollapsed] = useState(false);
  const [fontStyleCollapsed, setFontStyleCollapsed] = useState(false);
  const [layoutStyleCollapsed, setLayoutStyleCollapsed] = useState(false);

  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const [width, setWidth] = useState(360);
  const [isResizing, setIsResizing] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(360);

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
    try {
      const tree = parseModuleTree(value);
      const updatedTree = updateTreeNode(tree, "edit", path, "", { name: cleanedValue });
      if (updatedTree) {
        onChange(moduleTreeToJSON(updatedTree));
      }
    } catch (e) {
      console.error(e);
    }
    setEditingPath(null);
  };

  const handleDelete = (path: string) => {
    try {
      const tree = parseModuleTree(value);
      const updatedTree = updateTreeNode(tree, "delete", path, "");
      if (updatedTree) {
        onChange(moduleTreeToJSON(updatedTree));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = (parentPath: string, kind: "module" | "function") => {
    try {
      const tree = parseModuleTree(value);
      const defaultName = kind === "module" ? "新模块" : "新功能";
      const updatedTree = updateTreeNode(tree, "add", parentPath, "", { name: defaultName, kind });
      if (updatedTree) {
        onChange(moduleTreeToJSON(updatedTree));
        const newPath = `${parentPath}/${defaultName}`;
        setEditingPath(newPath);
        setEditingValue(defaultName);
        if (collapsedNodePaths.includes(parentPath)) {
          onCollapsedNodePathsChange(collapsedNodePaths.filter(p => p !== parentPath));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const renderOutline = () => {
    let tree: ModuleTreeNode;
    try {
      tree = parseModuleTree(value);
    } catch (error) {
      return (
        <div style={{ padding: "16px 8px", color: "#ef4444", fontSize: "13px", textAlign: "center" }}>
          ⚠️ JSON 格式错误，请先检查并修正源码。<br />
          <span style={{ fontSize: "11px", display: "inline-block", marginTop: "8px" }}>
            {error instanceof Error ? error.message : "无效 JSON"}
          </span>
        </div>
      );
    }

    const renderNode = (
      node: ModuleTreeNode,
      currentPath: string = "",
      parentKind: "system" | "module" | "function" = "system"
    ): JSX.Element => {
      const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;
      const isCollapsed = collapsedNodePaths.includes(nodePath);
      const hasChildren = node.children && node.children.length > 0;
      const isSystem = node.kind === "system" || !currentPath;
      const isHidden = hiddenNodePaths.includes(nodePath);

      let icon = "📄";

      if (isSystem) {
        icon = "🏢";
      } else if (node.kind === "module") {
        icon = "📦";
      }

      const isEditing = editingPath === nodePath;

      const renderLabel = () => {
        if (isEditing) {
          return (
            <input
              type="text"
              value={editingValue}
              onChange={(e) => setEditingValue(e.target.value)}
              onBlur={() => commitEdit(nodePath)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  commitEdit(nodePath);
                } else if (e.key === "Escape") {
                  setEditingPath(null);
                }
              }}
              autoFocus
              className="outline-node-input"
              onClick={(e) => e.stopPropagation()}
            />
          );
        }
        return <span className="outline-node-name" style={{ fontWeight: isSystem ? 600 : 500 }}>{node.name}</span>;
      };

      const renderActions = () => {
        return (
          <div className="outline-actions" onClick={(e) => e.stopPropagation()}>
            {!isEditing && (
              <>
                {!isSystem && (
                  <button
                    type="button"
                    className="outline-action-btn"
                    onClick={() => {
                      if (onHiddenNodePathsChange) {
                        onHiddenNodePathsChange(
                          isHidden
                            ? hiddenNodePaths.filter(p => p !== nodePath)
                            : [...hiddenNodePaths, nodePath]
                        );
                      }
                    }}
                    title={isHidden ? "亮显节点" : "隐藏节点"}
                  >
                    {isHidden ? "🙈" : "👁️"}
                  </button>
                )}
                <button
                  type="button"
                  className="outline-action-btn"
                  onClick={() => {
                    setEditingPath(nodePath);
                    setEditingValue(node.name);
                  }}
                  title="重命名"
                >
                  ✏️
                </button>
              </>
            )}
            {isSystem && (
              <button
                type="button"
                className="outline-action-btn"
                onClick={() => handleAdd(nodePath, "module")}
                title="添加模块"
              >
                ➕📦
              </button>
            )}
            {node.kind === "module" && parentKind === "system" && (
              <>
                <button
                  type="button"
                  className="outline-action-btn"
                  onClick={() => handleAdd(nodePath, "function")}
                  title="添加功能"
                >
                  ➕📄
                </button>
                <button
                  type="button"
                  className="outline-action-btn"
                  onClick={() => handleAdd(nodePath, "module")}
                  title="添加子模块"
                >
                  ➕📦
                </button>
              </>
            )}
            {node.kind === "module" && parentKind === "module" && (
              <button
                type="button"
                className="outline-action-btn"
                onClick={() => handleAdd(nodePath, "function")}
                title="添加功能"
              >
                ➕📄
              </button>
            )}
            {!isSystem && (
              <button
                type="button"
                className="outline-action-btn delete"
                onClick={() => handleDelete(nodePath)}
                title="删除"
              >
                ❌
              </button>
            )}
          </div>
        );
      };

      if (isSystem) {
        return (
          <div key={nodePath} className="outline-module-item">
            <div
              className={`outline-system-title outline-node-row node-sys-name ${isHidden ? "node-hidden" : ""}`}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingPath(nodePath);
                setEditingValue(node.name);
              }}
            >
              <span style={{ marginRight: "6px" }}>{icon}</span>
              {renderLabel()}
              {renderActions()}
            </div>
            {hasChildren && !isCollapsed && (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
                {node.children?.map(child => renderNode(child, nodePath, "system"))}
              </div>
            )}
          </div>
        );
      }

      if (node.kind === "module") {
        const isPlatform = parentKind === "system";
        const headerClass = isPlatform ? "node-platform" : "node-module";
        return (
          <div key={nodePath} className="outline-module-item" style={{ marginLeft: "8px", borderLeft: "2px solid #e5e7eb", paddingLeft: "8px" }}>
            <div
              onClick={() => {
                onCollapsedNodePathsChange(
                  isCollapsed
                    ? collapsedNodePaths.filter(p => p !== nodePath)
                    : [...collapsedNodePaths, nodePath]
                );
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingPath(nodePath);
                setEditingValue(node.name);
              }}
              className={`outline-module-header outline-node-row ${headerClass} ${isCollapsed ? "collapsed" : "expanded"} ${isHidden ? "node-hidden" : ""}`}
              style={{ display: "flex", alignItems: "center" }}
            >
              <span style={{ display: "inline-block", transform: isCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", marginRight: "4px" }}>
                ▼
              </span>
              <span style={{ marginRight: "4px" }}>{icon}</span>
              {renderLabel()}
              {hasChildren && (
                <span style={{ fontSize: "10px", color: isCollapsed ? "#991b1b" : "#1e3a8a", opacity: 0.6, marginLeft: "6px" }}>
                  ({node.children?.length} 子节点)
                </span>
              )}
              {renderActions()}
            </div>
            {!isCollapsed && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px", paddingLeft: "10px" }}>
                {node.children?.map(child => renderNode(child, nodePath, "module"))}
              </div>
            )}
          </div>
        );
      }

      return (
        <div
          key={nodePath}
          className={`outline-function-item outline-node-row node-sub ${isHidden ? "node-hidden" : ""}`}
          style={{ marginLeft: "8px", paddingLeft: "8px" }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setEditingPath(nodePath);
            setEditingValue(node.name);
          }}
        >
          <span style={{ marginRight: "4px" }}>{icon}</span>
          {renderLabel()}
          {renderActions()}
        </div>
      );
    };

    return (
      <div className="outline-tree-container">
        {renderNode(tree)}
      </div>
    );
  };

  return (
    <>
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
            <h2 style={{ margin: 0, fontSize: "16px" }}>结构化输入（JSON）</h2>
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
              value={value}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
              spellCheck={false}
              style={{ minHeight: "260px" }}
            />
          ) : (
            renderOutline()
          )}

          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

      <div className="style-panel">
        <div
          onClick={() => setStylePanelCollapsed(!stylePanelCollapsed)}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: stylePanelCollapsed ? "0" : "10px",
            cursor: "pointer",
            userSelect: "none"
          }}
        >
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "10px", transform: stylePanelCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", display: "inline-block" }}>
              ▼
            </span>
            节点样式配置
          </h3>
          {!stylePanelCollapsed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNodeStyleChange(defaultNodeStyle);
              }}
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
          )}
        </div>
        {!stylePanelCollapsed && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "10px" }}>
            {/* 1. 基础外观 */}
            <div className="style-group" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h4
                onClick={() => setBaseStyleCollapsed(!baseStyleCollapsed)}
                style={{
                  margin: "0 0 4px",
                  fontSize: "12px",
                  color: "#6b7280",
                  fontWeight: 600,
                  borderBottom: "1px dashed #e5e7eb",
                  paddingBottom: "2px",
                  cursor: "pointer",
                  userSelect: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                <span style={{ fontSize: "10px", transform: baseStyleCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", display: "inline-block" }}>
                  ▼
                </span>
                🎨 基础外观 (Base Appearance)
              </h4>
              {!baseStyleCollapsed && (
                <div className="style-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <label>
                    <span>边框颜色</span>
                    <input
                      type="color"
                      value={nodeStyle.borderColor}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("borderColor", event.target.value, false)
                      }
                    />
                  </label>
                  <label>
                    <span>边框粗细</span>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={nodeStyle.borderWidth}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("borderWidth", event.target.value, true)
                      }
                    />
                  </label>
                  <label>
                    <span>背景颜色</span>
                    <input
                      type="color"
                      value={nodeStyle.backgroundColor}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("backgroundColor", event.target.value, false)
                      }
                    />
                  </label>
                  <label>
                    <span>圆角半径</span>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      value={nodeStyle.borderRadius}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("borderRadius", event.target.value, true)
                      }
                    />
                  </label>
                  <label>
                    <span>连接线粗细 (px)</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={nodeStyle.edgeWidth}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("edgeWidth", event.target.value, true)
                      }
                    />
                  </label>
                </div>
              )}
            </div>

            {/* 2. 字体与排版 */}
            <div className="style-group" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h4
                onClick={() => setFontStyleCollapsed(!fontStyleCollapsed)}
                style={{
                  margin: "0 0 4px",
                  fontSize: "12px",
                  color: "#6b7280",
                  fontWeight: 600,
                  borderBottom: "1px dashed #e5e7eb",
                  paddingBottom: "2px",
                  cursor: "pointer",
                  userSelect: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                <span style={{ fontSize: "10px", transform: fontStyleCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", display: "inline-block" }}>
                  ▼
                </span>
                ✍️ 字体与排版 (Typography)
              </h4>
              {!fontStyleCollapsed && (
                <div className="style-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <label>
                    <span>字体颜色</span>
                    <input
                      type="color"
                      value={nodeStyle.fontColor}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("fontColor", event.target.value, false)
                      }
                    />
                  </label>
                  <label>
                    <span>字体</span>
                    <select
                      value={nodeStyle.fontFamily || "SimSun"}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        handleStyleFieldChange("fontFamily", event.target.value, false)
                      }
                    >
                      <option value="SimSun">宋体 (SimSun)</option>
                      <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                      <option value="SimHei">黑体 (SimHei)</option>
                    </select>
                  </label>
                  <label>
                    <span>字体大小</span>
                    <select
                      value={nodeStyle.fontSize}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        handleStyleFieldChange("fontSize", event.target.value, true)
                      }
                    >
                      <option value={22}>三号 (22px)</option>
                      <option value={20}>小三 (20px)</option>
                      <option value={18}>四号 (18px)</option>
                      <option value={16}>小四 (16px)</option>
                      <option value={14}>五号 (14px)</option>
                    </select>
                  </label>
                </div>
              )}
            </div>

            {/* 3. 布局与间距 */}
            <div className="style-group" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <h4
                onClick={() => setLayoutStyleCollapsed(!layoutStyleCollapsed)}
                style={{
                  margin: "0 0 4px",
                  fontSize: "12px",
                  color: "#6b7280",
                  fontWeight: 600,
                  borderBottom: "1px dashed #e5e7eb",
                  paddingBottom: "2px",
                  cursor: "pointer",
                  userSelect: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                <span style={{ fontSize: "10px", transform: layoutStyleCollapsed ? "rotate(-90deg)" : "none", transition: "transform 0.15s", display: "inline-block" }}>
                  ▼
                </span>
                📐 布局与间距 (Layout & Spacing)
              </h4>
              {!layoutStyleCollapsed && (
                <div className="style-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <label>
                    <span>排版方向</span>
                    <select
                      value={nodeStyle.layoutDirection}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        handleStyleFieldChange("layoutDirection", event.target.value, false)
                      }
                    >
                      <option value="TB">向下 (垂直树)</option>
                      <option value="LR">向右 (水平树)</option>
                    </select>
                  </label>
                  <label>
                    <span>模块节点间隔</span>
                    <input
                      type="number"
                      min={0}
                      value={nodeStyle.moduleGap}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("moduleGap", event.target.value, true)
                      }
                    />
                  </label>
                  <label>
                    <span>功能项间隔</span>
                    <input
                      type="number"
                      min={5}
                      value={nodeStyle.functionGap}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("functionGap", event.target.value, true)
                      }
                    />
                  </label>
                  <label>
                    <span>功能节点宽度</span>
                    <input
                      type="number"
                      min={20}
                      max={200}
                      value={nodeStyle.functionWidth}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        handleStyleFieldChange("functionWidth", event.target.value, true)
                      }
                    />
                  </label>
                  <label className="checkbox-label" style={{ gridColumn: "span 2", display: "flex", alignItems: "center", gap: "8px", margin: "4px 0", fontSize: "12px", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={nodeStyle.unifiedHeight}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        onNodeStyleChange({ ...nodeStyle, unifiedHeight: event.target.checked })
                      }
                      style={{ cursor: "pointer" }}
                    />
                    <span>统一功能项高度</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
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
  </>
);
};
