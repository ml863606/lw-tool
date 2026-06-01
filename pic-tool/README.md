# 功能模块图自动生成器（本地 Web）

根据结构化 YAML 输入自动生成功能模块图，减少手工拖拽。

## 快速开始

```bash
npm install
npm run dev
```

浏览器访问：`http://localhost:5173`

## 输入示例

```yaml
name: 系统
kind: system
children:
  - name: 模块1
    kind: module
    children:
      - name: 功能1
        kind: function
      - name: 功能2
        kind: function
  - name: 模块2
    kind: module
    children:
      - name: 功能1
        kind: function
      - name: 功能2
        kind: function
```

说明：

- `kind: module` 的节点，其子节点按横向排列
- `kind: function` 的节点，其子节点按纵向排列

## 当前能力（MVP）

- YAML 输入与解析
- 自动布局生成树状图
- 节点样式配置（边框/背景/字体）
- 画布缩放/平移
- 导出 PNG

## 技术栈

- React + TypeScript + Vite
- reactflow
- elkjs
- yaml
- html-to-image
