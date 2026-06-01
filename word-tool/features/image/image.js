import { validateRange, showToast } from '../shared.js';

/**
 * 设置图片数字输入框自动纠偏与校验逻辑
 */
export function setupImageInputs() {
  const inputs = [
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
      el.value = val.toFixed(1);
    };
  });
}

/**
 * 一键设置图片及图题的核心逻辑
 */
export async function applyImageSettings() {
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
