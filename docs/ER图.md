# SQL 自动生成 ER 图（本地 Web）实施方案

## 1. 项目目标

构建一个本地运行的 Web 工具模块：用户粘贴 MySQL DDL（完整建表 SQL）后，系统自动解析并生成 ER 图预览（实体、字段、主外键关系），支持缩放/拖拽与 PNG 导出，减少手工绘图成本。

## 2. 范围定义

### 2.1 MVP（当前阶段）

- 本地运行（浏览器访问）
- 顶部 Tab 可切换到“ER图生成”
- 支持粘贴 MySQL DDL（可包含多张表）
- 一键解析并生成 ER 图（实体 + 字段 + 关系线）
- 支持缩放、平移、拖动微调
- 支持导出 PNG
- 解析失败时显示可读错误信息

### 2.2 后续阶段

- 支持 `ALTER TABLE ... ADD CONSTRAINT` 外键补充语句
- 支持更多 SQL 方言（PostgreSQL / SQL Server）
- 支持关系筛选、按模块分组、折叠大表
- 支持导出 SVG / JSON

## 3. 技术选型

### 3.1 前端框架

- `React + TypeScript + Vite`
- 理由：与现有工程一致，便于复用状态与组件

### 3.2 SQL 解析

- 首版：复用现有 DDL 解析能力，按 MySQL 语法子集解析
- 可选增强：`node-sql-parser`（MySQL 模式）
- 理由：将 SQL 转为结构化模型后，便于关系推断与渲染

### 3.3 图渲染与交互

- `reactflow`
- 理由：节点/连线交互成熟，适配 ER 图实体卡片与关系线

### 3.4 自动布局

- 首版：规则布局（按表分列 + 关系线直连）
- 增强：`elkjs` 自动布局，降低大图交叉

## 4. 核心数据模型

输入（示例）：

```sql
CREATE TABLE `user_account` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dept_id` bigint DEFAULT NULL,
  `username` varchar(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_dept_id` (`dept_id`),
  CONSTRAINT `fk_user_dept` FOREIGN KEY (`dept_id`) REFERENCES `department` (`id`)
);

CREATE TABLE `department` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
);
```

统一中间结构（建议）：

```ts
type ErField = {
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
  comment?: string;
};

type ErEntity = {
  id: string;
  tableName: string;
  tableComment?: string;
  fields: ErField[];
};

type ErRelation = {
  id: string;
  fromEntityId: string;
  toEntityId: string;
  fromFieldNames: string[];
  toFieldNames: string[];
  relationType: "one_to_one" | "one_to_many" | "many_to_many" | "unknown";
  source: "explicit_fk" | "inferred";
};

type ErGraph = {
  entities: ErEntity[];
  relations: ErRelation[];
};
```

流程：

1. SQL 文本 -> AST / 结构化语句
2. 语句 -> `ErEntity[]` + 显式 FK 关系
3. 关系规则映射 -> `ErRelation[]`
4. `ErGraph` -> React Flow 节点/边
5. 画布交互与导出 PNG

## 5. 功能设计

### 5.1 页面布局

- 顶部：Tab（功能模块图 / 用例图 / 三线表生成 / ER图生成）
- 左侧：MySQL DDL 输入面板
- 右侧：ER 图画布
- 顶部工具栏：生成、重置、导出 PNG

### 5.2 ER 渲染规则

- 实体节点：表名 + 字段列表（字段可标识 PK/FK）
- 关系线：实体间连线，边标签显示关联字段（如 `dept_id -> id`）
- 基数（首版）：
  - 显式 FK 默认渲染为 `N:1`（子表 -> 父表）
  - 复杂关系先标记 `unknown`，避免错误推断

### 5.3 交互逻辑

- 点击“生成”：解析 SQL 并渲染 ER 图
- 点击“重置”：恢复示例 SQL 与空预览
- 点击“导出 PNG”：导出当前视图
- SQL 非法：提示错误原因（尽量含位置/上下文）

## 6. 项目结构（建议）

```text
lw-tool/
  docs/
    实施方案.md
    三线表.md
    用例图.md
    ER图.md
  src/
    components/
      ErGenerator.tsx
    core/
      er/
        ddlParser.ts
        relationMapper.ts
        layout.ts
    types/
      er.ts
    styles/
      app.css
```

## 7. 开发里程碑

### M1：MVP 可运行（本次目标）

- 完成 SQL 输入与基础校验
- 完成 MySQL DDL -> `ErEntity[]` 解析
- 完成显式 FK -> `ErRelation[]` 映射
- 完成 ER 图渲染与 PNG 导出

### M2：可用性增强

- 增强错误提示（语句级定位）
- 优化布局（减少交叉、提升可读性）
- 增加字段级显示开关（显示类型/注释）

### M3：产品化增强

- 支持更多 SQL 方言
- 支持关系筛选与模块分组
- 与三线表共享统一 SQL 中间模型

## 8. 风险与应对

- DDL 写法差异导致解析失败
  - 应对：明确支持语法子集；对不支持语法给出清晰提示
- 外键缺失导致关系不完整
  - 应对：MVP 仅保证显式 FK；后续增加可选“推断关系”模式
- 大图可读性与性能下降
  - 应对：限制首版规模；后续引入布局优化与按需渲染
- 关系方向/基数误判风险
  - 应对：首版保守标注，无法确认时显示 `unknown`

## 9. 验收标准（MVP）

- 可在本地切换到“ER图生成”页
- 粘贴 MySQL DDL 后可生成 ER 图
- 实体字段信息正确（表名、字段、PK）
- 显式外键关系线正确连接
- 图可缩放平移并支持导出 PNG
- SQL 非法时有可读错误提示
