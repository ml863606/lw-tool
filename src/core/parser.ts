import { ModuleTreeNode } from "./types";

interface InputSchema {
  sys_name: string;
  platform: Array<{
    name: string;
    module: string[];
  }>;
}

const isInputSchema = (val: unknown): val is InputSchema => {
  if (typeof val !== "object" || val === null) return false;
  const o = val as any;
  if (typeof o.sys_name !== "string") return false;
  if (!Array.isArray(o.platform)) return false;
  return o.platform.every((p: any) => {
    return typeof p.name === "string" && Array.isArray(p.module) && p.module.every((m: any) => typeof m === "string");
  });
};

const transformToModuleTree = (input: InputSchema): ModuleTreeNode => {
  return {
    name: input.sys_name,
    kind: "system",
    children: input.platform.map(p => ({
      name: p.name,
      kind: "module",
      children: p.module.map(m => ({
        name: m,
        kind: "function"
      }))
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
      "输入结构不合法：需包含 sys_name 字符串及 platform 列表，每个平台包含 name 字符串及 module 字符串列表"
    );
  }

  return transformToModuleTree(parsed);
};
