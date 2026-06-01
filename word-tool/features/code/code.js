import { showToast } from '../shared.js';

/**
 * 初始化代码高亮模块的事件绑定和校验
 */
export function setupCodeInputs() {
  const textarea      = document.getElementById('code-input');
  const langSelect    = document.getElementById('code-lang');
  const themeSelect   = document.getElementById('code-theme');
  const sizeSelect    = document.getElementById('code-font-size');
  const borderCb      = document.getElementById('code-border-bg');
  const readBtn       = document.getElementById('btn-read-code');
  const replaceBtn    = document.getElementById('btn-replace-code');

  if (readBtn)    readBtn.onclick    = handleReadAndHighlight;
  if (replaceBtn) replaceBtn.onclick = replaceDocumentCode;

  // 任何参数变化都实时刷新预览
  [langSelect, themeSelect, sizeSelect, borderCb].forEach(el => {
    if (el) el.addEventListener('change', updateCodePreview);
  });
  if (textarea) textarea.addEventListener('input', updateCodePreview);

  // 初始化渲染一次（哪怕是空状态提示）
  updateCodePreview();
}

// ─────────────────────────────────────────────────────────────
// 高亮核心：占位符替换策略，彻底规避正则嵌套干扰
// ─────────────────────────────────────────────────────────────

const KEYWORDS = new Set([
  'abstract','assert','boolean','break','byte','case','catch','char','class',
  'const','continue','def','default','delete','do','double','elif','else',
  'except','extends','finally','float','for','from','function','if','implements',
  'import','instanceof','int','interface','let','long','new','null','on','or',
  'package','private','protected','public','return','select','short','static',
  'super','switch','this','throw','throws','try','update','var','void','where',
  'while','with','yield','and','not','in','is','as','True','False','None',
  'join','left','right','group','by','order','having','insert','drop','alter',
  'create','table','index','view','exists','between','like','limit','offset',
]);

/**
 * 将代码字符串转为高亮 HTML 片段（不含换行处理）
 * 策略：先把注释/字符串整体抠出来编号占位 → 再对剩余部分做关键字/数字着色 → 最后还原
 */
function highlightCode(rawCode, _lang, theme = 'light') {
  const C = theme === 'dark'
    ? { keyword:'#ff79c6', comment:'#6272a4', string:'#f1fa8c', number:'#bd93f9', builtin:'#8be9fd' }
    : { keyword:'#d73a49', comment:'#6a737d', string:'#032f62', number:'#005cc5', builtin:'#6f42c1' };

  const bold = theme === 'dark'
    ? { keyword: true }
    : { keyword: true };

  const slots = [];   // 保存被抠出的片段

  function saveSlot(html) {
    const id = `__SLOT_${slots.length}__`;
    slots.push(html);
    return id;
  }

  // 1. HTML 转义原始代码（先转义，再做高亮处理）
  let s = rawCode
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. 抠出多行注释  /* ... */
  s = s.replace(/\/\*[\s\S]*?\*\//g, m =>
    saveSlot(`<span style="color:${C.comment};font-style:italic">${m}</span>`));

  // 3. 抠出单行注释 // ... 和 # ...
  s = s.replace(/(\/\/[^\n]*)|(#[^\n]*)/g, m =>
    saveSlot(`<span style="color:${C.comment};font-style:italic">${m}</span>`));

  // 4. 抠出三引号字符串（Python）"""...""" / '''...'''
  s = s.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, m =>
    saveSlot(`<span style="color:${C.string}">${m}</span>`));

  // 5. 抠出普通字符串 "..." / '...' / `...`
  s = s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, m =>
    saveSlot(`<span style="color:${C.string}">${m}</span>`));

  // 6. 关键字高亮（仅匹配完整单词，且当前字符不在占位符内）
  s = s.replace(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g, (_, word) => {
    if (KEYWORDS.has(word)) {
      const fw = bold.keyword ? 'font-weight:bold;' : '';
      return `<span style="color:${C.keyword};${fw}">${word}</span>`;
    }
    return _;
  });

  // 7. 数字高亮
  s = s.replace(/\b(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g,
    (_, n) => `<span style="color:${C.number}">${n}</span>`);

  // 8. 还原占位符
  s = s.replace(/__SLOT_(\d+)__/g, (_, i) => slots[parseInt(i)]);

  return s;
}

// ─────────────────────────────────────────────────────────────
// 生成带行号的 HTML 表格（预览 & Word 插入共用）
// ─────────────────────────────────────────────────────────────

function buildHighlightedHtml(code, lang, theme, fontSize, hasBorder) {
  const highlighted = highlightCode(code, lang, theme);

  const T = theme === 'dark'
    ? { bg: '#282a36', border: '#44475a', text: '#f8f8f2', numBg: 'rgba(255,255,255,0.04)' }
    : { bg: '#f6f8fa', border: '#e1e4e8', text: '#24292e', numBg: '#f0f0f0' };

  // 把换行转为 <br> 并保留缩进空格
  const lines = highlighted.split('\n');

  // 只将 Tab 转为 4 个空格，其余空格直接保留（配合 white-space:pre-wrap）
  // 绝对不做 / → &nbsp; 替换，否则会破坏 <span style="..."> 属性中的空格！
  const toHtmlLine = ln => ln.replace(/\t/g, '    ');

  if (!hasBorder) {
    // 简单无边框模式：用 <pre> 语义保留空白
    const body = lines.map(toHtmlLine).join('\n');
    return `<div style="font-family:Consolas,'Courier New',monospace;font-size:${fontSize}pt;color:${T.text};white-space:pre-wrap;word-break:break-word;line-height:1.6;">${body}</div>`;
  }

  // 带行号的双列表格模式
  // 行号列：每行一个 <p>（Word 对 <p> 支持更好，<div> 可能被合并）
  const numCol = lines.map((_, i) => {
    const n = i + 1;
    return `<p style="margin:0;line-height:1.6;text-align:right;padding-right:6px;white-space:nowrap;">${n < 10 ? '0'+n : n}.</p>`;
  }).join('');

  // 代码列：每行一个 <p>，空行用空格占位保证高度一致
  const codeCol = lines.map(toHtmlLine).map(l =>
    `<p style="margin:0;line-height:1.6;white-space:pre-wrap;word-break:break-word;">${l.length ? l : ' '}</p>`
  ).join('');

  return `<table style="width:100%;border-collapse:collapse;border:1px solid ${T.border};background:${T.bg};margin:6px 0;font-family:Consolas,'Courier New',monospace;font-size:${fontSize}pt;"><tbody><tr><td style="width:36pt;vertical-align:top;padding:8px 0;background:${T.numBg};border-right:2.5px solid #52c41a;color:#8c8c8c;">${numCol}</td><td style="vertical-align:top;padding:8px 12px;color:${T.text};">${codeCol}</td></tr></tbody></table>`;
}

// ─────────────────────────────────────────────────────────────
// 实时预览
// ─────────────────────────────────────────────────────────────

export function updateCodePreview() {
  const textarea  = document.getElementById('code-input');
  const previewEl = document.getElementById('code-preview');
  if (!textarea || !previewEl) return;

  const code = textarea.value;
  if (!code.trim()) {
    previewEl.innerHTML = `<span style="color:rgba(255,255,255,0.3);font-style:italic;font-size:12px;">粘贴或载入代码后，高亮效果将在此处实时显示...</span>`;
    previewEl.style.cssText = 'padding:14px;border:1px dashed rgba(255,255,255,0.12);border-radius:8px;background:rgba(0,0,0,0.1);';
    return;
  }

  const lang     = document.getElementById('code-lang')?.value    ?? 'auto';
  const theme    = document.getElementById('code-theme')?.value   ?? 'light';
  const fontSize = document.getElementById('code-font-size')?.value ?? '10.5';
  const hasBg    = document.getElementById('code-border-bg')?.checked ?? true;

  previewEl.style.cssText = 'width:100%;box-sizing:border-box;overflow-x:auto;';
  previewEl.innerHTML = buildHighlightedHtml(code, lang, theme, fontSize, hasBg);
}

// ─────────────────────────────────────────────────────────────
// 载入并高亮：尝试从 Word 选区读取，否则仅刷新预览
// ─────────────────────────────────────────────────────────────

async function handleReadAndHighlight() {
  const btn = document.getElementById('btn-read-code');
  if (btn) { btn.disabled = true; btn.innerText = '读取中...'; }

  let loaded = false;

  try {
    if (typeof Word !== 'undefined') {
      await Word.run(async ctx => {
        const sel = ctx.document.getSelection();
        sel.load('text');
        await ctx.sync();

        const txt = sel.text?.trim();
        if (txt && txt.length > 0) {
          const textarea = document.getElementById('code-input');
          if (textarea) textarea.value = txt;
          loaded = true;
          showToast('代码已从文档选区载入！', 'success');
        } else {
          showToast('请先在文档中选中代码文本，或直接在编辑框中粘贴代码。', 'warning');
        }
      });
    }
  } catch (e) {
    console.warn('Word.run 不可用，跳过选区读取:', e.message);
  }

  // 无论是否读取到 Word 选区，都刷新预览
  updateCodePreview();

  if (btn) { btn.disabled = false; btn.innerText = '载入并高亮'; }
}

// ─────────────────────────────────────────────────────────────
// 替换原文
// ─────────────────────────────────────────────────────────────

export async function replaceDocumentCode() {
  const btn = document.getElementById('btn-replace-code');
  const textarea = document.getElementById('code-input');

  if (!textarea || !textarea.value.trim()) {
    showToast('编辑器中无代码内容！', 'warning');
    return;
  }

  if (btn) { btn.disabled = true; btn.innerText = '替换中...'; }

  try {
    const code     = textarea.value;
    const lang     = document.getElementById('code-lang')?.value    ?? 'auto';
    const theme    = document.getElementById('code-theme')?.value   ?? 'light';
    const fontSize = document.getElementById('code-font-size')?.value ?? '10.5';
    const hasBg    = document.getElementById('code-border-bg')?.checked ?? true;

    const htmlToInsert = buildHighlightedHtml(code, lang, theme, fontSize, hasBg);

    await Word.run(async ctx => {
      const sel = ctx.document.getSelection();
      sel.insertHtml(htmlToInsert, Word.InsertLocation.replace);
      await ctx.sync();
      showToast('代码高亮已成功写入文档！', 'success');
    });
  } catch (e) {
    console.error('替换失败:', e);
    showToast('写入文档失败，请在 Word 中重试！', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.innerText = '替换原文'; }
  }
}
