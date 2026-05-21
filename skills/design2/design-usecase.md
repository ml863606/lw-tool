# Skill: design-usecase

## 目标

严格按照业务说明生成 UML 用例图，输出格式固定为 **PlantUML**。

---

## 输入

- `business_text`：业务说明（必填）
- `module_name`：模块名称（可选，默认“业务系统”）
- `actors`：角色列表（可选，若缺失则从业务说明中抽取）
- `constraints`：业务约束（可选，如“必须审批后生效”）

---

## 输出

仅输出一个 **PlantUML 代码块**，不要输出额外解释。

```plantuml
@startuml 模块名称
left to right direction

actor 角色A
actor 角色B

rectangle "模块名称" {
  usecase "一级用例" as UC1
  usecase "二级子用例A" as UC1_1
}

角色A --> UC1
UC1 ..> UC1_1: <<include>>
@enduml
```

---

## 生成规则（强制）

1. 必须从业务说明提取角色与用例，不得凭空添加角色或流程。
2. 顶层结构固定使用：
   - `@startuml 模块名`
   - `left to right direction`
   - `actor`
   - `rectangle "模块名" { usecase ... }`
   - `@enduml`
3. 用例命名使用中文业务语义，避免技术实现词（如“调接口”“写SQL”）。
4. 存在必经子步骤时使用 `<<include>>`。
5. 存在条件扩展步骤时使用 `<<extend>>`。
6. 每个角色至少连接一个主用例；孤立角色或孤立用例禁止输出。

---

## 关系判定规范

### 1) 角色-用例关联

- 用 `角色 --> 主用例` 表示参与关系。
- 一个角色可关联多个主用例。

### 2) include 关系

以下情况使用 `A ..> B: <<include>>`：

- B 是 A 的必经子功能；
- A 每次执行都必须调用 B；
- 业务规则明确“必须先做/必填/必检”。

### 3) extend 关系

以下情况使用 `A ..> B: <<extend>>`：

- 仅在特定条件触发的可选行为；
- 异常处理、附加处理、增强流程。

---

## 用例分层建议

1. 一级用例：面向业务能力（如“毕业生信息管理”）。
2. 二级用例：面向操作动作（如“新增/修改/删除/查询”）。
3. 建议节点规模：
   - 主用例 3~8 个；
   - 子用例每个主用例 2~6 个。

---

## 防胡编约束

1. 不得补充业务说明未提及的审批流、外部系统、复杂权限链。
2. 不得把“实现细节”当作用例（如“写缓存”“建索引”）。
3. 信息不足时可使用中性用例名（如“信息维护”），但不得臆造细节。
4. 若业务说明冲突，优先保守建模：减少争议关系，保留核心主线。

---

## 最终执行模板（给模型）

当你执行本 skill 时，遵循下面模板：

1. 抽取角色（actor）和一级业务能力（主用例）。
2. 将主用例拆解为二级子用例。
3. 判定 `include` / `extend` 关系。
4. 输出 PlantUML（仅代码块）。

最终输出格式：

```plantuml
@startuml 相应的模块名称
left to right direction

actor 系统管理员
actor 普通用户

rectangle "用户管理系统" {
  usecase "用户信息管理" as UC1
  usecase "权限管理" as UC2

  usecase "新增用户" as UC1_1
  usecase "修改用户" as UC1_2
  usecase "删除用户" as UC1_3
  usecase "查询用户" as UC1_4

  usecase "分配角色" as UC2_1
  usecase "设置权限" as UC2_2
  usecase "权限查询" as UC2_3
}

系统管理员 --> UC1
系统管理员 --> UC2
普通用户 --> UC1

UC1 ..> UC1_1: <<include>>
UC1 ..> UC1_2: <<include>>
UC1 ..> UC1_3: <<include>>
UC1 ..> UC1_4: <<include>>

UC2 ..> UC2_1: <<include>>
UC2 ..> UC2_2: <<include>>
UC2 ..> UC2_3: <<include>>
@enduml
```

