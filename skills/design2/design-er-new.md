# Skill: design-er-new

## 目标

基于提供的 SQL DDL、模块描述或用例说明，生成**全局（简化版）ER图**，用于宏观展示系统核心实体及其业务关联。
要求最终仅以 **`.dot`（Graphviz DOT）** 格式输出纯代码块。

---

## 核心规范（强制，与标准版不同）

**【禁止输出任何属性节点】**
根据提供的图片示例，该类型 ER 图为了保持宏观架构的整洁，**完全去除了属性（Attribute）节点**。

1. **实体（Entity）**：仅使用矩形 `shape=box`，Label 为纯中文业务名。
2. **关系（Relationship）**：仅使用菱形 `shape=diamond`，Label 为业务动词（如“拥有”、“发起”、“管理”）。
3. **禁止属性（Attribute）**：**绝对不要输出**任何 `shape=ellipse` 节点（如ID、姓名、状态等字段一律忽略）。
4. **基数标注（Cardinality）**：必须在连线上标注 `1` 或 `N` 或 `M`（例如：用户 --1-- 拥有 --N-- 订单）。

---

## 输入

- `sql_text` / `abstract_text`: SQL 语句或系统需求描述。
- `project_context`（可选）: 项目的业务模块、角色等信息。

---

## 输出与 DOT 代码规范

仅输出一个可直接渲染的 **DOT 代码块**（不要混入多余解释文本）：

```dot
graph GlobalER {
  // 推荐采用全局左右布局，适合发散型关系的展现
  layout=dot;
  rankdir=LR;
  splines=true;
  nodesep=0.8;
  ranksep=1.2;

  // 默认节点为矩形实体
  node [fontname="Microsoft YaHei", shape=box];
  edge [fontname="Microsoft YaHei"];

  // ================= 1. 实体定义 =================
  user_e       [label="用户"];
  record_e     [label="预约入场记录"];
  admin_e      [label="超级管理员"];
  car_space_e  [label="停车场车位"];

  // ================= 2. 关系定义 =================
  // 切换默认形状为菱形
  node [shape=diamond];
  
  start_r      [label="发起"];
  own_r        [label="拥有"];
  manage_r     [label="管理"];

  // ================= 3. 连线与基数 =================
  user_e -- start_r [label="1"];
  start_r -- record_e [label="N"];

  record_e -- own_r [label="N"];
  own_r -- car_space_e [label="1"];

  admin_e -- manage_r [label="1"];
  manage_r -- car_space_e [label="N"];
}
```

---

## 排版与布局建议

参考示例图的视觉效果：
1. **多对一发散**：核心角色（如“用户”、“超级管理员”）通常位于图的两侧或中心点，向四周发散出多个关系。可以使用 `rankdir=LR` 使“用户”在左，“系统日志/管理员”在右，中间是业务实体。
2. **无向连线**：图表使用无向图 `graph` 和 `--` 连接。
3. **线条样式**：尽量避免线条过度弯曲，可以使用 `splines=polyline` 或 `splines=true`。
4. **避免交叉**：如果存在大量交叉，可以通过隐式子图（subgraph）调整节点所在的层级（rank）。

---

## 执行步骤（给模型）

1. 分析输入的 SQL 或业务需求，提取所有的**表/业务对象**作为实体。
2. 分析角色与实体、实体与实体之间的业务联系，归纳为**动词关系**。
3. **丢弃所有字段/属性信息**。
4. 生成纯实体与关系的交互网络。
5. 严格按照 DOT 模板，输出且**仅输出一个 ```dot 代码块**。
