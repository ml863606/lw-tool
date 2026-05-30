import { applyThreeLineTable, setupTableInputs } from './features/table/table.js';
import { applyImageSettings, setupImageInputs } from './features/image/image.js';

// 初始化 Office 加载项
Office.onReady((info) => {
  if (info.host === Office.HostType.Word) {
    // 绑定事件
    document.getElementById("btn-apply-threeline").onclick = applyThreeLineTable;
    document.getElementById("btn-apply-images").onclick = applyImageSettings;
    
    // 初始化各模块的输入框校验
    setupTableInputs();
    setupImageInputs();
  }
});
