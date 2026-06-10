# Skill: design-er

## 目标

基于**论文摘要**与**SQL DDL/SQL语句**，在不臆造业务关系的前提下，智能推断实体间关系，生成**标准 Chen ER 图**，并以 **`.dot`（Graphviz DOT）** 输出。

---

## Chen 标准约束（强制）

必须遵循标准 Chen 表示法：

1. 实体（Entity）使用**矩形**。
2. 属性（Attribute）使用**椭圆**。
3. 关系（Relationship）使用**菱形**。
4. 主键属性可用下划线或 `PK` 标记。
5. 基数（1:1 / 1:N / M:N）必须标注在关系连线上。

> 若输入描述与 Chen 标准冲突（例如把关系也写成矩形），以**标准 Chen**为准。

---

## 输入

- `abstract_text`: 论文摘要（中文或英文）
- `sql_text`: SQL 语句（优先 DDL，如 `CREATE TABLE`、`ALTER TABLE ... FOREIGN KEY`）
- `project_context`（可选）: 项目领域背景、术语表、模块说明

---

## 输出

仅输出一个可直接渲染的 **DOT 代码块**（不要混入多余解释文本）：

```dot
graph ChenER {
  graph [rankdir=LR, splines=ortho, nodesep=0.8, ranksep=1.0];
  node  [fontname="Microsoft YaHei"];
  edge  [fontname="Microsoft YaHei"];

  // 实体
  user_e [label="用户", shape=box];

  // 属性
  user_id_a [label="用户ID", shape=ellipse];

  // 关系
  belong_r [label="隶属", shape=diamond];

  // 实体-属性
  user_id_a -- user_e;

  // 实体-关系-实体 + 基数
  user_e -- belong_r [label="N"];
  belong_r -- dept_e [label="1"];
}
```

---

## 推断流程

### 第一步：从 SQL 提取“硬证据”

1. 识别实体：每张业务表对应一个实体（中间表可作为关系型实体候选）。
2. 识别属性：字段名、类型、注释；标记主键、唯一键、外键。
3. 识别显式关系：
   - `FOREIGN KEY` 为最高优先级证据。
   - `ALTER TABLE ... ADD CONSTRAINT` 同等处理。

### 第二步：结合摘要做“语义对齐”

1. 将摘要中的业务名词映射到表/字段（例如“学生”“课程”“选课记录”）。
2. 对关系命名进行业务化（如 `fk_user_dept` → “隶属”）。
3. 仅在摘要与 SQL 共同支持时才提升关系语义，不得脱离 SQL 硬证据随意新增关系。

### 第三步：关系判定规则

1. **优先级**：显式外键 > 唯一约束+外键组合 > 中间表模式 > 名称猜测。
2. **1:N**：子表外键指向父表主键，默认子表 `N`、父表 `1`。
3. **1:1**：外键列同时唯一（`UNIQUE`）或与主键重合。
4. **M:N**：中间表包含两个（或以上）外键并形成复合主键/唯一键时，拆解为两个 1:N，并可抽象为一个关系菱形。
5. 无法确认时：
   - 不强行输出确定关系；
   - 可降级为“候选关系”并在关系名加 `?`（如 `关联?`）。

---

## 防胡编约束（强制）

1. 不得凭常识臆造 SQL 中不存在的关系。
2. 不得将“字段同名”直接当作关系，除非有外键/约束/摘要语义共同支持。
3. 每条关系至少要有一类证据：
   - 结构证据（FK/约束/中间表）
   - 语义证据（摘要或项目上下文）
4. 证据不足时宁缺毋滥，避免输出误导性关系。

---

## DOT 生成规范

1. 使用无向图：`graph` + `--`（Chen 图重在语义结构）。
2. **不要在显示文本中使用 `实体:` / `属性:` / `关系:` 前缀**。
3. 实体显示名必须是中文业务名（如“毕业生”“学院”），不要附带表名英文后缀。
4. 推荐使用“内部节点ID + 中文label”的写法：
   - 实体：`student_e [label="毕业生", shape=box]`
   - 属性：`stu_no_a [label="学号", shape=ellipse]`
   - 关系：`study_r [label="就读", shape=diamond]`
5. 实体节点 `shape=box`，属性节点 `shape=ellipse`，关系节点 `shape=diamond`。
6. 基数字段放在线标签：`[label="1"]`、`[label="N"]`。
7. 保持输出可直接被 Graphviz 渲染，不输出伪代码。
8. 版式要求“美观优先、可读优先”：
   - 不强制矩形四边排布，可根据关系密度自动选择更自然布局；
   - 优先减少连线交叉，保持视觉分组清晰；
   - 关系节点尽量居中放在关联实体之间；
   - 保持留白均匀、节点间距一致、整体视觉平衡。

### 美学布局建议（强烈推荐）

1. 布局优先级：`清晰可读 > 结构正确 > 几何整齐`。
2. 优先将核心实体放在视觉中心，附属实体环绕分布。
3. 同一业务域实体尽量邻近，跨域关系尽量短线连接。
4. 关系较多时优先 `splines=true`，关系较少时可用 `splines=ortho`。
5. 推荐启用：`overlap=false`、`nodesep`/`ranksep` 合理留白。

### DOT 输出模式（新增）

支持两种 DOT 输出模式：

1. `chen_standard`（默认）
   - 使用 `graph ChenER { ... }`
   - 推荐参数：`rankdir=LR`、`splines=ortho`
   - 适合结构清晰、阅读友好场景

2. `chen_neato`（Graphviz 教程风格，默认）
   - 使用 `graph ER { ... }`
   - 固定启用：`layout=neato`
   - 可选参数：`edge[len=1.5]`、`splines=ortho`、`overlap=false`
   - 适合贴近 Graphviz Gallery 教程风格场景

当用户明确要求“neato/教程风格”时，输出 `chen_neato` 模式。
当用户未指定输出模式时，默认输出 `chen_neato`（`graph ER` + `layout=neato`）。

`chen_neato` 模板示例：

```dot
graph ER {
  layout=neato;
  splines=true;
  overlap=false;
  edge[len=1.5];
  node [fontname="Microsoft YaHei"];
  edge [fontname="Microsoft YaHei"];

  // 实体（美观优先布局，不强制四边矩形）
  student_e [label="毕业生", shape=box, pos="0,-2!", pin=true];
  major_e   [label="专业",   shape=box, pos="4,1!",  pin=true];
  college_e [label="学院",   shape=box, pos="-3,3!", pin=true];

  // 属性
  stu_no_a   [label="学号",     shape=ellipse, pos="-2,-5!", pin=true];
  stu_name_a [label="学生姓名", shape=ellipse, pos="-2,-3!", pin=true];
  major_n_a  [label="专业名称", shape=ellipse, pos="6,0!",  pin=true];

  // 关系
  study_r  [label="就读", shape=diamond, pos="2,-2!", pin=true];
  belong_r [label="隶属", shape=diamond, pos="2,2!",  pin=true];

  stu_no_a -- student_e;
  stu_name_a -- student_e;
  major_n_a -- major_e;

  student_e -- study_r [label="N"];
  study_r -- major_e [label="1"];

  major_e -- belong_r [label="N"];
  belong_r -- college_e [label="1"];
}
```

---

## 最终执行模板（给模型）

当你执行本 skill 时，遵循下面模板：

1. 先解析 SQL，列出实体/属性/显式外键。
2. 再读取摘要，做术语映射与关系命名。
3. 按证据强度确认关系基数。
4. 按 Graphviz neato 教程风格输出 DOT（保持 Chen 图元语义，布局以美观与可读性优先）。

最终输出格式：

```dot
graph ER {
  layout=neato;
  splines=true;
  overlap=false;
  edge[len=1.5];

  // 1) 实体：仅中文显示名，布局以美观和可读性优先（不强制矩形四边）
  // 2) 属性：椭圆并连接实体
  // 3) 关系：菱形并位于实体之间
  // 4) 基数：在线上标注 1/N/M
}
```

