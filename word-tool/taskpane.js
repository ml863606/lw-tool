// 初始化 Office 加载项
Office.onReady((info) => {
  if (info.host === Office.HostType.Word) {
    // 绑定事件
    document.getElementById("btn-apply-threeline").onclick = applyThreeLineTable;
    
    // 初始化滑动条与Badge数值联动
    setupSliders();
  }
});

/**
 * 设置滑动条联动逻辑
 */
function setupSliders() {
  const sliders = [
    { id: 'top-border-width', badge: 'val-top' },
    { id: 'bottom-border-width', badge: 'val-bottom' },
    { id: 'header-border-width', badge: 'val-header' }
  ];
  
  sliders.forEach(s => {
    const el = document.getElementById(s.id);
    const badge = document.getElementById(s.badge);
    if (el && badge) {
      el.oninput = () => {
        badge.textContent = el.value + ' pt';
      };
    }
  });
}

/**
 * 应用三线表格式化核心逻辑
 */
async function applyThreeLineTable() {
  const btn = document.getElementById("btn-apply-threeline");
  
  // 获取用户设置的磅数 (Points)
  const topW = parseFloat(document.getElementById("top-border-width").value);
  const bottomW = parseFloat(document.getElementById("bottom-border-width").value);
  const headerW = parseFloat(document.getElementById("header-border-width").value);
  
  // 获取应用范围
  const scope = document.querySelector('input[name="apply-scope"]:checked').value;
  
  // 禁用按钮防双击，并显示 loading 状态
  btn.disabled = true;
  const originalText = btn.innerText;
  btn.innerText = "正在格式化...";
  
  try {
    await Word.run(async (context) => {
      let tables;
      if (scope === "selection") {
        // 获取选区中的表格
        const range = context.document.getSelection();
        tables = range.tables;
      } else {
        // 获取全文表格
        tables = context.document.body.tables;
      }
      
      tables.load("items");
      await context.sync();
      
      if (tables.items.length === 0) {
        showToast("未找到表格！请先将光标置于表格中，或确保文档内有表格。", "warning");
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
