# Skill: design-class

## 目标

根据提供的**功能模块**和**源代码的目录**（以及可选的核心代码片段），自动分析并理清 Java 类之间的继承、实现、关联、依赖、聚合、组合等关系，提取其核心属性和方法，生成符合 Mermaid 规范的 **Java 类图**，输出格式固定为 **Mermaid classDiagram**。

---

## 输入

- `functional_module`：功能模块说明（必填，描述该模块的业务功能、核心逻辑与用户交互）
- `code_directory`：源代码的目录结构/类文件列表（必填，展示项目的包结构及包含的类/接口文件）
- `core_code`（可选）：核心类的代码片段或定义（可选，如实体类定义、核心服务接口等）

---

## 输出

仅输出一个 **Mermaid 代码块**，不要输出额外解释文字。

格式示例：
```mermaid
classDiagram
    class User {
      +String id
      +String name
      +login()
      +logout()
    }
    class Session {
      +String token
      +Date expiresAt
    }
    User "1" -- "many" Session : creates
```

---

## 生成规则（强制）

1. 必须使用指定的 Mermaid `classDiagram` 语法结构。
2. 类图应准确反映提供的“功能模块”中的业务逻辑，并与“源代码目录”中发现的类文件一一对应或合理映射。
3. 每个类必须包含关键的属性（成员变量）和方法（成员函数），并标明访问修饰符：
   - `+` 表示 `public`
   - `-` 表示 `private`
   - `#` 表示 `protected`
   - `~` 表示 `package/internal`
4. 必须清晰、准确地表达类之间的关系：
   - **泛化/继承**（Inheritance）：`SuperClass <|-- SubClass`
   - **实现**（Realization）：`Interface <|.. RealizationClass`
   - **关联**（Association）：`ClassA --> ClassB` 或 `ClassA -- ClassB`（ClassA 与 ClassB 有联系/单向或双向引用）
   - **依赖**（Dependency）：`ClassA ..> ClassB`（ClassA 临时使用 ClassB，如作为方法参数或局部变量）
   - **聚合**（Aggregation）：`ClassA o-- ClassB`（ClassA 拥有 ClassB，但 ClassB 可以独立存在，代表“整体-部分”关系）
   - **组合**（Composition）：`ClassA *-- ClassB`（ClassA 包含 ClassB，且 ClassB 的生命周期受 ClassA 控制，不能独立存在）
5. 必须在关系连线上标注基数（Multiplicity，如 `"1" -- "many"`，或者 `"1" -- "0..*"` 等）与关系描述（如 `: creates`、`: belongs to`）。
6. 不得凭空添加与输入的功能模块和源代码目录完全无关的类或关系。
7. 保持类图简洁、清晰，重点展示核心业务实体、服务接口、控制器或核心组件，避免将琐碎的、与核心业务无关的工具类或辅助类全部画入。

---

## 类与关系判定规范

### 1) 类与包结构分析
- **实体层（Entity/Model/POJO）**：通常映射为类图中的核心实体，属性大多对应数据库字段，方法通常为 Getter/Setter（类图中可省略 Getter/Setter 以保持整洁，主要展示业务方法）。
- **业务逻辑层（Service）**：通常由接口（Interface）与实现类（Impl）组成，如 `UserService` 和 `UserServiceImpl`。接口与实现类之间为**实现关系**（`<|..`）。
- **控制层/表现层（Controller/Handler）**：通过调用 Service 层来处理请求。Controller 与 Service 之间通常为**依赖关系**（`..>`）或**关联关系**（`-->`）。
- **数据访问层（DAO/Mapper）**：由 Service 层调用以执行数据库操作。Service 与 DAO/Mapper 之间通常为**关联关系**（`-->`）或**依赖关系**（`..>`）。

### 2) 关系判定规则
- **继承与实现**：基于命名规范（如 `AbstractService <|-- UserServiceImpl` 或 `UserService <|.. UserServiceImpl`）以及 Java 的 `extends` / `implements` 关键字（如果提供了源码）。
- **组合与聚合**：
  - 如果一个类中包含另一个类的集合/引用，且它们在生命周期上是强绑定的（例如，订单 Order 包含订单项 OrderItem），则判定为**组合关系**（`Order *-- OrderItem`）。
  - 如果一个类包含另一个类的引用，但它们可以独立存在（例如，部门 Department 包含员工 User），则判定为**聚合关系**（`Department o-- User`）。
- **依赖**：若 ClassA 的方法参数或返回值中包含 ClassB，但在 ClassA 中没有作为成员变量持久持有，则判定为**依赖关系**（`ClassA ..> ClassB`）。
- **关联**：若 ClassA 持有 ClassB 作为成员变量，且非强绑定的组合/聚合，则判定为**关联关系**（`ClassA --> ClassB`）。

---

## 防胡编约束（强制）

1. 类名必须与“源代码目录”中的文件名及包名结构完全一致，严禁拼写错误或擅自修改类名。
2. 属性与方法的类型及命名需优先参考“核心代码（可选）”输入，若无核心代码，应根据“功能模块”中描述的业务行为，结合 Java 开发规范合理推断，严禁胡乱猜测无业务意义的属性或方法。
3. 关系基数（如 `"1"`, `"many"`, `"0..*"`）必须具有明确的业务或数据逻辑支撑（例如：一个 User 拥有多个 Session），无法确认时可使用通用关联，不得强行编造复杂的生命周期约束（如组合）。
4. 保证输出的 Mermaid 代码在语法上是绝对正确的，不得输出包含多余标点、未闭合大括号或非标准 Mermaid 关键字的伪代码。

---

## 最终执行模板（给模型）

当你执行本 skill 时，遵循下面模板：

1. 解析输入，提取主要 Java 类与接口，确定其所属层次与角色（如 Controller, Service, Entity 等）。
2. 结合“功能模块”与“源代码目录”，为核心类列出关键的属性（带合理的数据类型）和方法（带合理的参数与返回类型），标明访问修饰符。
3. 判定类与类之间的关系（继承、实现、关联、依赖、聚合、组合），确认基数及关系说明。
4. 仅输出符合 Mermaid 规范的 `classDiagram` 代码块。

最终输出格式：

```mermaid
classDiagram
    class ClassA {
      +Type field1
      -Type field2
      +method1(ParamType param) ReturnType
    }
    class ClassB {
      +Type field
      +method()
    }
    ClassA "1" -- "many" ClassB : creates
```
