import { applyThreeLineTable, setupTableInputs } from './features/table/table.js';
import { applyImageSettings, setupImageInputs } from './features/image/image.js';
import { setupCodeInputs } from './features/code/code.js';

// 初始化 Office 加载项
Office.onReady((info) => {
  if (info.host === Office.HostType.Word) {
    // 绑定事件
    document.getElementById("btn-apply-threeline").onclick = applyThreeLineTable;
    document.getElementById("btn-apply-images").onclick = applyImageSettings;
    
    // 初始化各模块的输入框校验及事件
    setupTableInputs();
    setupImageInputs();
    setupCodeInputs();

    // 路由控制：根据 query 参数显示特定卡片
    handleRouting();
  }
});

/**
 * 根据 URL 传参控制功能模块面板的显隐
 */
function handleRouting() {
  const urlParams = new URLSearchParams(window.location.search);
  const feature = urlParams.get('feature');
  
  const secThreeline = document.getElementById('sec-threeline');
  const secImage = document.getElementById('sec-image');
  const secCode = document.getElementById('sec-code');
  
  if (feature === 'table') {
    if (secThreeline) secThreeline.classList.add('active');
    if (secImage) secImage.classList.remove('active');
    if (secCode) secCode.classList.remove('active');
  } else if (feature === 'image') {
    if (secThreeline) secThreeline.classList.remove('active');
    if (secImage) secImage.classList.add('active');
    if (secCode) secCode.classList.remove('active');
  } else if (feature === 'code') {
    if (secThreeline) secThreeline.classList.remove('active');
    if (secImage) secImage.classList.remove('active');
    if (secCode) secCode.classList.add('active');
  } else {
    // 默认或无参数：所有功能卡片均激活显示
    if (secThreeline) secThreeline.classList.add('active');
    if (secImage) secImage.classList.add('active');
    if (secCode) secCode.classList.add('active');
  }
}


