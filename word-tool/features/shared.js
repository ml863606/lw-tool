/**
 * 校验并限制数值范围和步长
 */
export function validateRange(val, defaultVal, min = 0.25, max = 6.0, step = 0.25) {
  if (isNaN(val)) return defaultVal;
  if (val < min) val = min;
  if (val > max) val = max;
  return parseFloat((Math.round(val / step) * step).toFixed(2));
}

/**
 * 弹出 Toast 提示框
 */
export function showToast(message, type = "success") {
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
