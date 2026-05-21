type ToolbarProps = {
  generating: boolean;
  showGrid: boolean;
  disableBeautify?: boolean;
  onGenerate: () => void;
  onBeautify: () => void;
  onCompact?: () => void;
  onToggleGrid: () => void;
  onReset: () => void;
  onExportPng: () => void;
  onExportVisio: () => void;
};

export const Toolbar = ({
  generating,
  showGrid,
  disableBeautify,
  onGenerate,
  onBeautify,
  onCompact,
  onToggleGrid,
  onReset,
  onExportPng,
  onExportVisio
}: ToolbarProps) => {
  return (
    <header className="toolbar">
      <div className="brand">功能模块图生成器</div>
      <div className="toolbar-actions">
        <button onClick={onGenerate} disabled={generating}>
          {generating ? "生成中..." : "生成图谱"}
        </button>
        <button onClick={onToggleGrid}>{showGrid ? "网格：开" : "网格：关"}</button>
        <button onClick={onBeautify} disabled={generating || disableBeautify}>
          一键美化排版
        </button>
        {onCompact && (
          <button onClick={onCompact} disabled={generating}>
            一键紧凑排版
          </button>
        )}
        <button onClick={onReset}>恢复示例</button>
        <button onClick={onExportPng}>导出 PNG</button>
        <button onClick={onExportVisio}>导出 Visio</button>
      </div>
    </header>
  );
};
