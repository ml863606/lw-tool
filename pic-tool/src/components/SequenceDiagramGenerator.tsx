import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import mermaid from "mermaid";

type TextOffset = { x: number; y: number };
type TextOffsetMap = Record<string, TextOffset>;

const defaultSequenceDiagram = `sequenceDiagram
    participant U as 用户
    participant W as Web前端
    participant S as 服务端
    participant D as 数据库

    U->>W: 提交登录信息
    W->>S: POST /login
    S->>D: 查询用户
    D-->>S: 返回用户记录
    alt 校验通过
        S-->>W: 返回 token
        W-->>U: 进入首页
    else 校验失败
        S-->>W: 返回错误信息
        W-->>U: 展示失败提示
    end`;

const fontOptions = [
  { label: "宋体 (SimSun)", value: "SimSun" },
  { label: "微软雅黑 (YaHei)", value: "Microsoft YaHei" },
  { label: "黑体 (SimHei)", value: "SimHei" },
  { label: "Arial", value: "Arial" }
];

const fontSizeOptions = [
  { label: "三号 (22px)", value: 22 },
  { label: "小三 (20px)", value: 20 },
  { label: "四号 (18px)", value: 18 },
  { label: "小四 (16px)", value: 16 },
  { label: "五号 (14px)", value: 14 },
  { label: "小五 (12px)", value: 12 }
];

const BASE_SEQUENCE_ROW_GAP = 40;
const DEFAULT_TEXT_LINE_GAP = 0;
const MESSAGE_TEXT_LINE_GAP = 8;
const CONTROL_TEXT_LINE_GAP = 8;

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "str" in error) {
    return String((error as { str?: unknown }).str ?? "时序图解析或渲染失败");
  }

  return "时序图解析或渲染失败";
};

const readNumberAttr = (element: Element, name: string): number | null => {
  const value = element.getAttribute(name);
  if (value === null) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const writeNumberAttr = (element: Element, name: string, value: number) => {
  element.setAttribute(name, String(Math.round(value * 100) / 100));
};

const applyTextOffset = (text: Element, offset: TextOffset | undefined) => {
  if (!offset) {
    return;
  }

  const x = readNumberAttr(text, "x");
  const y = readNumberAttr(text, "y");
  if (x !== null) {
    writeNumberAttr(text, "x", x + offset.x);
  }
  if (y !== null) {
    writeNumberAttr(text, "y", y + offset.y);
  }

  text.querySelectorAll("tspan").forEach((tspan) => {
    const tspanX = readNumberAttr(tspan, "x");
    const tspanY = readNumberAttr(tspan, "y");
    if (tspanX !== null) {
      writeNumberAttr(tspan, "x", tspanX + offset.x);
    }
    if (tspanY !== null) {
      writeNumberAttr(tspan, "y", tspanY + offset.y);
    }
  });
};

const markEditableText = (text: Element, key: string, offsets: TextOffsetMap) => {
  text.setAttribute("data-sequence-text-key", key);
  text.setAttribute("tabindex", "0");
  text.setAttribute("role", "button");
  applyTextOffset(text, offsets[key]);
};

const postProcessMessageTextSvg = (svg: string, fontSize: number, offsets: TextOffsetMap): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svg, "image/svg+xml");

  if (doc.querySelector("parsererror")) {
    return svg;
  }

  const root = doc.documentElement;
  const messageLines = Array.from(root.querySelectorAll("line.messageLine0, line.messageLine1"));
  const messageTexts = Array.from(root.querySelectorAll("text.messageText"));

  messageTexts.forEach((text, index) => {
    const line = messageLines[index];
    const lineY = line ? readNumberAttr(line, "y1") : null;
    if (lineY === null) {
      return;
    }

    const textY = lineY - fontSize - MESSAGE_TEXT_LINE_GAP;
    writeNumberAttr(text, "y", textY);
    text.querySelectorAll("tspan").forEach((tspan) => writeNumberAttr(tspan, "y", textY));
    markEditableText(text, `messageText:${index}`, offsets);
  });

  Array.from(root.querySelectorAll("text.labelText")).forEach((text, index) => {
    markEditableText(text, `labelText:${index}`, offsets);
  });

  Array.from(root.querySelectorAll('g[data-et="control-structure"]')).forEach((group) => {
    const horizontalLoopLineYs = Array.from(group.querySelectorAll("line.loopLine"))
      .map((line) => {
        const y1 = readNumberAttr(line, "y1");
        const y2 = readNumberAttr(line, "y2");
        return y1 !== null && y2 !== null && Math.abs(y1 - y2) < 0.01 ? y1 : null;
      })
      .filter((value): value is number => value !== null);

    if (horizontalLoopLineYs.length === 0) {
      return;
    }

    Array.from(group.querySelectorAll("text.loopText, text.sectionTitle")).forEach((text) => {
      const currentY = readNumberAttr(text, "y");
      if (currentY === null) {
        return;
      }

      const nearestLineY = horizontalLoopLineYs.reduce((nearest, lineY) => {
        return Math.abs(lineY - currentY) < Math.abs(nearest - currentY) ? lineY : nearest;
      }, horizontalLoopLineYs[0]);
      const textY = nearestLineY - CONTROL_TEXT_LINE_GAP;
      writeNumberAttr(text, "y", textY);
      text.querySelectorAll("tspan").forEach((tspan) => writeNumberAttr(tspan, "y", textY));
    });
  });

  Array.from(root.querySelectorAll("text.loopText")).forEach((text, index) => {
    markEditableText(text, `loopText:${index}`, offsets);
  });

  Array.from(root.querySelectorAll("text.sectionTitle")).forEach((text, index) => {
    markEditableText(text, `sectionTitle:${index}`, offsets);
  });

  return new XMLSerializer().serializeToString(root);
};

export const SequenceDiagramGenerator = () => {
  const [mermaidText, setMermaidText] = useState(defaultSequenceDiagram);
  const [svgMarkup, setSvgMarkup] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fontFamily, setFontFamily] = useState("SimSun");
  const [fontSize, setFontSize] = useState(16);
  const [branchGap, setBranchGap] = useState(80);
  const [rowGap, setRowGap] = useState(40);
  const [textLineGap, setTextLineGap] = useState(DEFAULT_TEXT_LINE_GAP);
  const [textOffsets, setTextOffsets] = useState<TextOffsetMap>({});
  const [selectedTextKey, setSelectedTextKey] = useState<string | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const renderSeqRef = useRef(0);

  const mermaidConfig = useMemo(
    () => {
      const fontSizePx = `${fontSize}px`;

      return {
        startOnLoad: false,
        securityLevel: "loose" as const,
        theme: "base" as const,
        themeCSS: `
          .sequence text,
          .sequenceDiagram text,
          .actor,
          .messageText,
          .noteText,
          .loopText,
          .labelText,
          .sectionTitle {
            font-family: ${fontFamily} !important;
            font-size: ${fontSizePx} !important;
          }
        `,
        themeVariables: {
          background: "#ffffff",
          primaryColor: "#ffffff",
          primaryBorderColor: "#111827",
          primaryTextColor: "#111827",
          actorBkg: "#ffffff",
          actorBorder: "#111827",
          actorTextColor: "#111827",
          actorLineColor: "#111827",
          signalColor: "#111827",
          signalTextColor: "#111827",
          labelBoxBkgColor: "#ffffff",
          labelBoxBorderColor: "#111827",
          labelTextColor: "#111827",
          loopTextColor: "#111827",
          noteBkgColor: "#fff7cc",
          noteBorderColor: "#111827",
          noteTextColor: "#111827",
          fontFamily,
          fontSize: fontSizePx
        },
        sequence: {
          actorMargin: branchGap,
          messageMargin: BASE_SEQUENCE_ROW_GAP,
          boxMargin: 10,
          boxTextMargin: 6,
          actorFontFamily: fontFamily,
          actorFontSize: fontSizePx,
          messageFontFamily: fontFamily,
          messageFontSize: fontSizePx,
          noteFontFamily: fontFamily,
          noteFontSize: fontSizePx,
          mirrorActors: true,
          useMaxWidth: false
        }
      };
    },
    [branchGap, fontFamily, fontSize]
  );

  const renderSequenceDiagram = useCallback(async () => {
    const currentSeq = renderSeqRef.current + 1;
    renderSeqRef.current = currentSeq;

    try {
      mermaid.mermaidAPI.globalReset();
      mermaid.initialize(mermaidConfig);
      const { svg } = await mermaid.render(`sequence-diagram-${Date.now()}-${currentSeq}`, mermaidText);
      const processedSvg = postProcessMessageTextSvg(svg, fontSize, textOffsets);

      if (renderSeqRef.current !== currentSeq) {
        return;
      }

      setSvgMarkup(processedSvg);
      setErrorMessage("");
    } catch (error) {
      if (renderSeqRef.current !== currentSeq) {
        return;
      }

      setSvgMarkup("");
      setErrorMessage(getErrorMessage(error));
    }
  }, [fontSize, mermaidConfig, mermaidText, textOffsets]);

  useEffect(() => {
    const root = svgWrapRef.current;
    if (!root) {
      return;
    }

    root.querySelectorAll("[data-sequence-text-key]").forEach((element) => {
      element.classList.toggle(
        "sequence-text-selected",
        element.getAttribute("data-sequence-text-key") === selectedTextKey
      );
    });
  }, [selectedTextKey, svgMarkup]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void renderSequenceDiagram();
    }, 100);

    return () => window.clearTimeout(timer);
  }, [renderSequenceDiagram]);

  const handleResetStyles = () => {
    setFontFamily("SimSun");
    setFontSize(16);
    setBranchGap(80);
    setRowGap(40);
    setTextLineGap(DEFAULT_TEXT_LINE_GAP);
    setTextOffsets({});
    setSelectedTextKey(null);
  };

  const handleResetExample = () => {
    setMermaidText(defaultSequenceDiagram);
    handleResetStyles();
  };

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("sequence-export-target");
    if (!target || !svgMarkup) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#ffffff",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `时序图-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, [svgMarkup]);

  const handleSvgTextClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target instanceof Element ? event.target.closest("[data-sequence-text-key]") : null;
    const key = target?.getAttribute("data-sequence-text-key") ?? null;
    setSelectedTextKey(key);
    svgWrapRef.current?.focus();
  }, []);

  const handleTextNudge = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!selectedTextKey || !event.shiftKey) {
        return;
      }

      const deltaByKey: Record<string, TextOffset> = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
      };
      const delta = deltaByKey[event.key];
      if (!delta) {
        return;
      }

      event.preventDefault();
      setTextOffsets((current) => {
        const previous = current[selectedTextKey] ?? { x: 0, y: 0 };
        return {
          ...current,
          [selectedTextKey]: {
            x: previous.x + delta.x,
            y: previous.y + delta.y
          }
        };
      });
    },
    [selectedTextKey]
  );

  return (
    <>
      <header className="generator-header">
        <div className="header-title">
          <h1>时序图生成 (Mermaid)</h1>
          <p className="header-subtitle">输入 Mermaid sequenceDiagram 代码，自动渲染为可导出的时序图</p>
        </div>
        <div className="header-actions">
          <button type="button" onClick={() => void renderSequenceDiagram()} className="primary-btn">
            生成时序图
          </button>
          <button type="button" onClick={handleResetExample}>
            恢复示例
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!svgMarkup}>
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <h2>Mermaid 时序图代码</h2>
          <textarea
            className="code-input sql-input"
            value={mermaidText}
            onChange={(event) => setMermaidText(event.target.value)}
            spellCheck={false}
            placeholder={`例如:\nsequenceDiagram\n  A->>B: 请求\n  B-->>A: 响应`}
          />
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="style-panel sequence-style-panel">
            <div className="sequence-style-heading">
              <h3>图表样式配置</h3>
              <button type="button" onClick={handleResetStyles}>
                重置样式
              </button>
            </div>
            <div className="sequence-style-grid">
              <label>
                <span>字体</span>
                <select value={fontFamily} onChange={(event) => setFontFamily(event.target.value)} disabled>
                  {fontOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>字体大小</span>
                <select value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))}>
                  {fontSizeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>横向分支间距 (px)</span>
                <input
                  type="number"
                  list="sequence-branch-gap-presets"
                  min={20}
                  max={260}
                  value={branchGap}
                  onChange={(event) => setBranchGap(Math.max(20, Number(event.target.value) || 20))}
                  disabled
                />
              </label>

              <label>
                <span>纵向每行间距 (px)</span>
                <input
                  type="number"
                  list="sequence-row-gap-presets"
                  min={10}
                  max={160}
                  value={rowGap}
                  onChange={(event) => setRowGap(Math.max(10, Number(event.target.value) || 10))}
                  disabled
                />
              </label>

              <label className="sequence-full-field">
                <span>字体到下方连接线距离 (px)</span>
                <input
                  type="number"
                  list="sequence-text-line-gap-presets"
                  min={0}
                  max={80}
                  value={textLineGap}
                  onChange={(event) => setTextLineGap(Math.max(0, Number(event.target.value) || 0))}
                  disabled
                />
              </label>
            </div>
          </div>
          <p className="usecase-tip">支持 Mermaid 原生 sequenceDiagram 语法，包括 participant、actor、alt、opt、loop、par、Note 等。</p>
        </section>

        <section className="canvas-panel sequence-canvas-panel" id="sequence-export-target">
          {svgMarkup ? (
            <div
              ref={svgWrapRef}
              className="sequence-svg-wrap"
              style={{ fontFamily, fontSize: `${fontSize}px` }}
              tabIndex={0}
              onClick={handleSvgTextClick}
              onKeyDown={handleTextNudge}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          ) : (
            <div className="er-placeholder">
              <p className="placeholder-hint">请先输入 Mermaid 时序图代码并点击“生成时序图”。</p>
            </div>
          )}
        </section>
      </section>

      <datalist id="sequence-branch-gap-presets">
        <option value="40" />
        <option value="60" />
        <option value="80" />
        <option value="100" />
        <option value="120" />
        <option value="160" />
      </datalist>
      <datalist id="sequence-row-gap-presets">
        <option value="20" />
        <option value="30" />
        <option value="40" />
        <option value="60" />
        <option value="80" />
        <option value="100" />
      </datalist>
      <datalist id="sequence-text-line-gap-presets">
        <option value="0" />
        <option value="2" />
        <option value="4" />
        <option value="6" />
        <option value="8" />
        <option value="12" />
      </datalist>
    </>
  );
};
