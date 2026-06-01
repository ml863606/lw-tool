import { ModuleTreeNode } from "./types";

interface SubModuleSchema {
  name: string;
  sub: string[];
}

interface InputSchema {
  sys_name: string;
  platform: Array<{
    name: string;
    module: Array<string | SubModuleSchema>;
  }>;
}

const isSubModuleSchema = (val: unknown): val is SubModuleSchema => {
  if (typeof val !== "object" || val === null) return false;
  const o = val as any;
  return typeof o.name === "string" && Array.isArray(o.sub) && o.sub.every((s: any) => typeof s === "string");
};

const isInputSchema = (val: unknown): val is InputSchema => {
  if (typeof val !== "object" || val === null) return false;
  const o = val as any;
  if (typeof o.sys_name !== "string") return false;
  if (!Array.isArray(o.platform)) return false;
  return o.platform.every((p: any) => {
    return (
      typeof p.name === "string" &&
      Array.isArray(p.module) &&
      p.module.every((m: any) => typeof m === "string" || isSubModuleSchema(m))
    );
  });
};

const transformToModuleTree = (input: InputSchema): ModuleTreeNode => {
  return {
    name: input.sys_name,
    kind: "system",
    children: input.platform.map(p => ({
      name: p.name,
      kind: "module",
      children: p.module.map(m => {
        if (typeof m === "string") {
          return {
            name: m,
            kind: "function"
          };
        } else {
          return {
            name: m.name,
            kind: "module",
            children: m.sub.map(s => ({
              name: s,
              kind: "function"
            }))
          };
        }
      })
    }))
  };
};

export const parseModuleTree = (input: string): ModuleTreeNode => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch (error) {
    const message = error instanceof Error ? error.message : "JSON 解析失败";
    throw new Error(`输入格式错误：${message}`);
  }

  if (!isInputSchema(parsed)) {
    throw new Error(
      "输入结构不合法：需包含 sys_name 字符串及 platform 列表，其中 module 列表的子项可以是字符串或包含 name 与 sub 字符串数组的对象"
    );
  }

  return transformToModuleTree(parsed);
};

export const filterCollapsedNodes = (
  node: ModuleTreeNode,
  collapsedPaths: string[],
  currentPath: string = ""
): ModuleTreeNode => {
  const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;
  if (collapsedPaths.includes(nodePath)) {
    return {
      ...node,
      children: []
    };
  }
  return {
    ...node,
    children: node.children?.map(child => filterCollapsedNodes(child, collapsedPaths, nodePath))
  };
};

export const moduleTreeToJSON = (tree: ModuleTreeNode): string => {
  const schema: InputSchema = {
    sys_name: tree.name,
    platform: (tree.children || []).map(p => {
      return {
        name: p.name,
        module: (p.children || []).map(m => {
          if (m.kind === "function" || !m.children) {
            return m.name;
          } else {
            return {
              name: m.name,
              sub: (m.children || []).map(s => s.name)
            };
          }
        })
      };
    })
  };
  return JSON.stringify(schema, null, 2);
};

