# Skill: design-sequence

## 目标

基于提供的功能描述、业务需求或接口调用流程，生成系统各模块/角色交互的**时序图（Sequence Diagram）**，用于展示动态的交互逻辑。
要求最终仅以 **Mermaid sequenceDiagram** 格式输出纯代码块。

---

## 核心规范

1. **必须使用 Mermaid sequenceDiagram 格式**。
2. **参与者（Participants）**：明确声明所有的角色或系统组件。可以使用 `participant Alias as Label` 别名语法使图表更具可读性。
3. **消息箭头规范**：
   - 同步消息/调用：使用 `->>`（实线带箭头）。
   - 异步消息/非阻塞调用：使用 `-)`（实线带半箭头）。
   - 响应/返回消息：使用 `-->>`（虚线带箭头）。
4. **控制流**（可选）：
   - 如果包含分支条件，使用 `alt` / `else` 块。
   - 如果包含循环，使用 `loop` 块。
   - 如果包含可选分支，使用 `opt` 块。
5. **激活状态（Activation）**（可选）：在发送请求后，使用 `activate` 显式激活接收者，在返回响应后使用 `deactivate` 停用接收者；或使用简写的 `+` 和 `-`。
6. **不包含多余解释**：输出结果必须是且仅是一个包含 `sequenceDiagram` 语法的内容。
7. **高度与内容精炼控制**：若需控制在“A4纸的一半高度”内，应保持时序图紧凑，整体消息交互（交互线条）建议控制在 8-12 步左右。只保留最核心的生命周期主链路（如核心的请求、处理与直接结果反馈），剔除前置准备、次要的辅助机制或复杂的错误回溯分支。

---

## 输入

- `flow_description` / `business_scenario`: 业务流程说明、用例描述或模块逻辑。
- `project_context`（可选）: 项目所用技术栈或已有接口设计。

---

## 输出与 Mermaid 代码规范

严格输出且**仅输出一个 ```mermaid 代码块**。示例如下：

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    Client->>API: GET /users
    API->>DB: query users
    DB-->>API: rows
    API-->>Client: JSON
```

或者更复杂的流程：

```mermaid
sequenceDiagram
    actor User as 用户
    participant Client as 客户端
    participant Server as 后端服务
    participant DB as 数据库

    User->>Client: 点击登录按钮
    activate Client
    Client->>Server: POST /api/login (username, password)
    activate Server
    Server->>DB: 查询用户是否存在
    activate DB
    DB-->>Server: 返回用户数据及哈希密码
    deactivate DB
    alt 密码匹配
        Server-->>Client: 200 OK (Token + 用户基本信息)
        Client-->>User: 登录成功，跳转主页
    else 密码错误
        Server-->>Client: 401 Unauthorized (错误提示)
        Client-->>User: 提示“用户名或密码错误”
    end
    deactivate Server
    deactivate Client
```

---

## 执行步骤（给模型）

1. 分析输入的业务流程或需求描述，提取出流程中涉及的所有**参与者（Participants）**与**执行者（Actor）**。
2. 按照时间从上到下的顺序，理清每一步的交互动作（请求与响应）。
3. 确定每一步消息的类型（同步 `->>`、异步 `-)` 或返回 `-->>`）。
4. 将流程转换为 Mermaid `sequenceDiagram` 语法，确保输出的格式为要求的形式。
5. 仅输出一个 ```mermaid 代码块。
