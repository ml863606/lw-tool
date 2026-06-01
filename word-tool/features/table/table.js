import { validateRange, showToast } from '../shared.js';

/**
 * 设置表格数字输入框自动纠偏与校验逻辑
 */
export function setupTableInputs() {
  const inputs = [
    { id: 'top-border-width', default: 1.5, min: 0.25, max: 6.0, step: 0.25 },
    { id: 'header-border-width', default: 0.75, min: 0.25, max: 6.0, step: 0.25 },
    { id: 'bottom-border-width', default: 1.5, min: 0.25, max: 6.0, step: 0.25 }
  ];
  
  inputs.forEach(item => {
    const el = document.getElementById(item.id);
    if (!el) return;
    
    el.onblur = () => {
      let val = parseFloat(el.value);
      val = validateRange(val, item.default, item.min, item.max, item.step);
      el.value = val.toFixed(2);
    };
  });
}

/**
 * 应用三线表格式化核心逻辑
 */
export async function applyThreeLineTable() {
  const btn = document.getElementById("btn-apply-threeline");
  if (!btn) return;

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
