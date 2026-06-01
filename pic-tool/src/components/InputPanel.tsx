import { useState, ChangeEvent } from "react";
import { NodeStyleConfig, defaultNodeStyle } from "../core/types";

type InputPanelProps = {
  value: string;
  onChange: (value: string) => void;
  errorMessage: string;
  nodeStyle: NodeStyleConfig;
  onNodeStyleChange: (next: NodeStyleConfig) => void;
};

export const InputPanel = ({
  value,
  onChange,
  errorMessage,
  nodeStyle,
  onNodeStyleChange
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

  return (
    <>
      <section className={`input-panel ${collapsed ? "collapsed" : ""}`}>
        <div className="input-panel-content">
          <h2>结构化输入（JSON）</h2>
      <textarea
        className="code-input"
        value={value}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        spellCheck={false}
      />
      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

      <div className="style-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <h3 style={{ margin: 0 }}>节点样式配置</h3>
          <button
            type="button"
            onClick={() => onNodeStyleChange(defaultNodeStyle)}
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
        <div className="style-grid">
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
          <label>
            <span>树排版方向</span>
            <select
              value={nodeStyle.layoutDirection}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                handleStyleFieldChange("layoutDirection", event.target.value, false)
              }
            >
              <option value="TB">向下排版 (垂直树)</option>
              <option value="LR">向右排版 (水平树)</option>
            </select>
          </label>
          <label>
            <span>功能文字方向</span>
            <select
              value={nodeStyle.functionTextDirection}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                handleStyleFieldChange("functionTextDirection", event.target.value, false)
              }
            >
              <option value="top-to-bottom">从上到下</option>
              <option value="right-to-left">从右到左</option>
            </select>
          </label>
          <label>
            <span>垂直功能节点宽度</span>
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
          <label className="checkbox-label">
            <span>统一功能项高度</span>
            <input
              type="checkbox"
              checked={nodeStyle.unifiedHeight}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onNodeStyleChange({ ...nodeStyle, unifiedHeight: event.target.checked })
              }
            />
          </label>
        </div>
      </div>
    </div>
  </section>
    <button
      type="button"
      className={`collapse-toggle-btn ${collapsed ? "collapsed" : ""}`}
      onClick={() => setCollapsed(!collapsed)}
      title={collapsed ? "展开面板" : "收缩面板"}
    >
      {collapsed ? "▶" : "◀"}
    </button>
  </>
);
};
