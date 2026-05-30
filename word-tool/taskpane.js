// 初始化 Office 加载项
Office.onReady((info) => {
  if (info.host === Office.HostType.Word) {
    // 绑定事件
    document.getElementById("btn-apply-threeline").onclick = applyThreeLineTable;
    document.getElementById("btn-apply-images").onclick = applyImageSettings;
    
    // 初始化数字输入框校验联动
    setupNumberInputs();
  }
});

/**
 * 校验并限制数值范围和步长
 */
function validateRange(val, defaultVal, min = 0.25, max = 6.0, step = 0.25) {
  if (isNaN(val)) return defaultVal;
  if (val < min) val = min;
  if (val > max) val = max;
  return parseFloat((Math.round(val / step) * step).toFixed(2));
}

/**
 * 设置数字输入框自动纠偏与校验逻辑
 */
function setupNumberInputs() {
  const inputs = [
    { id: 'top-border-width', default: 1.5, min: 0.25, max: 6.0, step: 0.25 },
    { id: 'header-border-width', default: 0.75, min: 0.25, max: 6.0, step: 0.25 },
    { id: 'bottom-border-width', default: 1.5, min: 0.25, max: 6.0, step: 0.25 },
    { id: 'img-width', default: 10.0, min: 1.0, max: 30.0, step: 0.1 },
    { id: 'img-height', default: 7.5, min: 1.0, max: 30.0, step: 0.1 },
    { id: 'img-space-before', default: 0.5, min: 0.0, max: 10.0, step: 0.1 },
    { id: 'img-space-after', default: 0.5, min: 0.0, max: 10.0, step: 0.1 }
  ];
  
  inputs.forEach(item => {
    const el = document.getElementById(item.id);
    if (!el) return;
    
    el.onblur = () => {
      let val = parseFloat(el.value);
      val = validateRange(val, item.default, item.min, item.max, item.step);
      el.value = val.toFixed(item.step < 0.25 ? 1 : 2);
    };
  });
}

/**
 * 应用三线表格式化核心逻辑
 */
async function applyThreeLineTable() {
  const btn = document.getElementById("btn-apply-threeline");
  
  // 获取并校验用户设置的磅数 (Points)
  const topW = validateRange(parseFloat(document.getElementById("top-border-width").value), 1.5, 0.25, 6.0, 0.25);
  const headerW = validateRange(parseFloat(document.getElementById("header-border-width").value), 0.75, 0.25, 6.0, 0.25);
  const bottomW = validateRange(parseFloat(document.getElementById("bottom-border-width").value), 1.5, 0.25, 6.0, 0.25);
  
  // 禁用按钮防双击，并显示 loading 状态
  btn.disabled = true;
  const originalText = btn.innerText;
  btn.innerText = "正在格式化...";
  
  try {
    await Word.run(async (context) => {
      // 获取全文表格
      const tables = context.document.body.tables;
      
      tables.load("items");
      await context.sync();
      
      if (tables.items.length === 0) {
        showToast("未找到表格！请确保当前文档内包含至少一个表格。", "warning");
        return;
      }
      
      // 遍历所有目标表格进行三线表处理
      for (let table of tables.items) {
        // 1. 清除所有的垂直线和内部水平线
        const clearLocations = [
          Word.BorderLocation.left,
          Word.BorderLocation.right,
          Word.BorderLocation.insideVertical,
          Word.BorderLocation.insideHorizontal
        ];
        
        for (let loc of clearLocations) {
          const border = table.getBorder(loc);
          border.type = Word.BorderType.none;
        }
        
        // 2. 设置顶线
        const topBorder = table.getBorder(Word.BorderLocation.top);
        topBorder.type = Word.BorderType.single;
        topBorder.color = "#000000"; // 黑色单实线
        topBorder.width = topW;
        
        // 3. 设置底线
        const bottomBorder = table.getBorder(Word.BorderLocation.bottom);
        bottomBorder.type = Word.BorderType.single;
        bottomBorder.color = "#000000"; // 黑色单实线
        bottomBorder.width = bottomW;
        
        // 4. 设置表头底线 (第一行的底边框)
        const rows = table.rows;
        rows.load("items");
        await context.sync();
        
        if (rows.items.length > 0) {
          const headerRow = rows.items[0];
          const headerBottomBorder = headerRow.getBorder(Word.BorderLocation.bottom);
          headerBottomBorder.type = Word.BorderType.single;
          headerBottomBorder.color = "#000000";
          headerBottomBorder.width = headerW;
        }
      }
      
      await context.sync();
      showToast(`成功应用三线表格式到 ${tables.items.length} 个表格!`, "success");
    });
  } catch (error) {
    console.error("排版执行错误:", error);
    showToast("操作失败，请确保您选中了正确的表格或重试！", "error");
  } finally {
    // 恢复按钮状态
    btn.disabled = false;
    btn.innerText = originalText;
  }
}

/**
 * 一键设置图片及图题的核心逻辑
 */
async function applyImageSettings() {
  const btn = document.getElementById("btn-apply-images");
  if (!btn) return;
  
  // 获取表单配置并校验安全范围
  const targetW = validateRange(parseFloat(document.getElementById("img-width").value), 10.0, 1.0, 30.0, 0.1);
  const targetH = validateRange(parseFloat(document.getElementById("img-height").value), 7.5, 1.0, 30.0, 0.1);
  const lockRatio = document.getElementById("img-lock-ratio").checked;
  const fontName = document.getElementById("img-font-name").value.trim() || "宋体";
  const fontSize = parseFloat(document.getElementById("img-font-size").value) || 10.5;
  const isBold = document.getElementById("img-bold").checked;
  const alignment = document.getElementById("img-align").value;
  const spaceBefore = validateRange(parseFloat(document.getElementById("img-space-before").value), 0.5, 0.0, 10.0, 0.1);
  const spaceAfter = validateRange(parseFloat(document.getElementById("img-space-after").value), 0.5, 0.0, 10.0, 0.1);
  
  // 禁用按钮防双击，并显示 loading 状态
  btn.disabled = true;
  const originalText = btn.innerText;
  btn.innerText = "正在排版...";
  
  try {
    await Word.run(async (context) => {
      // 1. 获取全文所有的嵌入式图片
      const pictures = context.document.body.inlinePictures;
      pictures.load("items");
      await context.sync();
      
      if (pictures.items.length === 0) {
        showToast("未找到任何图片！", "warning");
        return;
      }
      
      // 2. 收集所有图片的段落以及紧邻的下一个段落（图题）
      const itemData = [];
      for (let picture of pictures.items) {
        // 载入图片的长宽属性
        picture.load(["width", "height"]);
        
        const imgPara = picture.paragraph;
        const nextPara = imgPara.getNextOrNullObject();
        
        imgPara.load("alignment");
        nextPara.load(["isNullObject", "text", "font"]);
        
        itemData.push({
          picture: picture,
          imgPara: imgPara,
          nextPara: nextPara
        });
      }
      
      await context.sync();
      
      // 3. 执行样式和大小的设置
      // 厘米 转换为 磅 (1 cm = 28.3465 pt)
      const targetWPoints = targetW * 28.3465;
      const targetHPoints = targetH * 28.3465;
      
      for (let item of itemData) {
        const { picture, imgPara, nextPara } = item;
        const origW = picture.width;
        const origH = picture.height;
        
        // 比例缩放逻辑
        if (lockRatio && origW > 0 && origH > 0) {
          const scaleW = targetWPoints / origW;
          const scaleH = targetHPoints / origH;
          const scale = Math.min(scaleW, scaleH);
          picture.width = origW * scale;
          picture.height = origH * scale;
        } else {
          picture.width = targetWPoints;
          picture.height = targetHPoints;
        }
        
        // 设置图片所在的段落属性
        imgPara.alignment = alignment;
        imgPara.spaceBefore = spaceBefore * 12; // 1行 约为 12 pt 间距
        imgPara.spaceAfter = 0; // 图片与下方的图题之间紧密相连，不留空白
        
        // 设置下一段（图题段落）属性
        if (nextPara && !nextPara.isNullObject && nextPara.text.trim().length > 0) {
          nextPara.alignment = alignment;
          nextPara.font.name = fontName;
          nextPara.font.size = fontSize;
          nextPara.font.bold = isBold;
          nextPara.spaceBefore = 3; // 图题与上方图片稍微间隔 3 pt
          nextPara.spaceAfter = spaceAfter * 12; // 图题下方距
        }
      }
      
      await context.sync();
      showToast(`成功排版 ${pictures.items.length} 张图片！`, "success");
    });
  } catch (error) {
    console.error("图片排版执行错误:", error);
    showToast("操作失败，请重试！", "error");
  } finally {
    btn.disabled = false;
    btn.innerText = originalText;
  }
}

/**
 * 弹出 Toast 提示框
 */
function showToast(message, type = "success") {
  const toast = document.getElementById("status-toast");
  const msgEl = document.getElementById("status-message");
  
  if (!toast || !msgEl) return;
  
  // 设置图标与文本
  let icon = "✨";
  if (type === "warning") {
    icon = "⚠️";
    toast.style.borderColor = "hsl(45, 90%, 55%)";
    toast.style.boxShadow = "0 0 20px hsla(45, 90%, 55%, 0.3)";
  } else if (type === "error") {
    icon = "❌";
    toast.style.borderColor = "hsl(0, 85%, 60%)";
    toast.style.boxShadow = "0 0 20px hsla(0, 85%, 60%, 0.3)";
  } else {
    // 恢复默认主题色
    toast.style.borderColor = "var(--accent-color)";
    toast.style.boxShadow = "0 0 20px var(--accent-glow)";
  }
  
  msgEl.innerText = `${icon} ${message}`;
  toast.classList.add("show");
  
  // 3秒后自动隐藏
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
