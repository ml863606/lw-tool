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

const IconSparkle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
  </svg>
);

const IconGrid = ({ on }: { on: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={on ? "#10b981" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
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

const IconVisio = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>
  </svg>
);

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
          <IconSparkle />
          {generating ? "生成中..." : "生成图谱"}
        </button>
        <button onClick={onToggleGrid}>
          <IconGrid on={showGrid} />
          {showGrid ? "网格：开" : "网格：关"}
        </button>
        <button onClick={onBeautify} disabled={generating || disableBeautify}>
          <IconWand />
          一键美化排版
        </button>
        {onCompact && (
          <button onClick={onCompact} disabled={generating}>
            <IconCompress />
            一键紧凑排版
          </button>
        )}
        <button onClick={onReset}>
          <IconReset />
          恢复示例
        </button>
        <button onClick={onExportPng}>
          <IconPng />
          导出 PNG
        </button>
        <button onClick={onExportVisio}>
          <IconVisio />
          导出 Visio
        </button>
      </div>
    </header>
  );
};

