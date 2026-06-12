import { ErDtoEdge, ErDtoGraph, ErDtoNode, ErDtoNodeKind } from "../../types/er-dto";

type DotAttrs = Record<string, string>;

const validKinds: ErDtoNodeKind[] = ["entity", "attribute", "relationship"];

const normalizeId = (value: string): string => {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1).trim();
  }

  return trimmed;
};

const stripComments = (input: string): string => {
  let result = "";
  let inQuote: string | null = null;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];
    const prev = input[index - 1];

    if ((char === '"' || char === "'") && prev !== "\\") {
      inQuote = inQuote === char ? null : inQuote ?? char;
      result += char;
      continue;
    }

    if (!inQuote && char === "/" && next === "/") {
      while (index < input.length && input[index] !== "\n") {
        index += 1;
      }
      result += "\n";
      continue;
    }

    if (!inQuote && char === "/" && next === "*") {
      index += 2;
      while (index < input.length && !(input[index] === "*" && input[index + 1] === "/")) {
        index += 1;
      }
      index += 1;
      continue;
    }

    result += char;
  }

  return result;
};

const extractBody = (dotText: string): string => {
  const cleaned = stripComments(dotText).trim();
  const openIndex = cleaned.indexOf("{");
  const closeIndex = cleaned.lastIndexOf("}");

  if (openIndex < 0 || closeIndex <= openIndex) {
    throw new Error("DOT 内容必须包含 graph/digraph 的花括号主体");
  }

  return cleaned.slice(openIndex + 1, closeIndex);
};

const splitStatements = (body: string): string[] => {
  const statements: string[] = [];
  let inQuote: string | null = null;
  let bracketDepth = 0;
  let start = 0;

  for (let index = 0; index < body.length; index += 1) {
    const char = body[index];
    const prev = body[index - 1];

    if ((char === '"' || char === "'") && prev !== "\\") {
      inQuote = inQuote === char ? null : inQuote ?? char;
      continue;
    }

    if (inQuote) {
      continue;
    }

    if (char === "[") {
      bracketDepth += 1;
      continue;
    }

    if (char === "]") {
      bracketDepth -= 1;
      continue;
    }

    if (char === ";" && bracketDepth === 0) {
      const statement = body.slice(start, index).trim();
      if (statement) {
        statements.push(statement);
      }
      start = index + 1;
    }
  }

  const rest = body.slice(start).trim();
  if (rest) {
    statements.push(rest);
  }

  return statements;
};

const splitAttrs = (attrText: string): string[] => {
  const parts: string[] = [];
  let inQuote: string | null = null;
  let start = 0;

  for (let index = 0; index < attrText.length; index += 1) {
    const char = attrText[index];
    const prev = attrText[index - 1];

    if ((char === '"' || char === "'") && prev !== "\\") {
      inQuote = inQuote === char ? null : inQuote ?? char;
      continue;
    }

    if (!inQuote && char === ",") {
      parts.push(attrText.slice(start, index).trim());
      start = index + 1;
    }
  }

  const rest = attrText.slice(start).trim();
  if (rest) {
    parts.push(rest);
  }

  return parts;
};

const parseAttrs = (statement: string): DotAttrs => {
  const attrMatch = statement.match(/\[([\s\S]*)\]\s*$/);
  if (!attrMatch) {
    return {};
  }

  const attrs: DotAttrs = {};
  for (const part of splitAttrs(attrMatch[1])) {
    const separatorIndex = part.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = part.slice(0, separatorIndex).trim();
    const value = normalizeId(part.slice(separatorIndex + 1));
    attrs[key] = value;
  }

  return attrs;
};

const stripAttrsFromStatement = (statement: string): string => statement.replace(/\[[\s\S]*\]\s*$/, "").trim();

const buildEdgeId = (source: string, target: string, index: number): string => `${source}->${target}-${index}`;

export const parseDotToErDto = (dotText: string): ErDtoGraph => {
  const body = extractBody(dotText);
  const nodeById = new Map<string, ErDtoNode>();
  const edges: ErDtoEdge[] = [];

  splitStatements(body).forEach((statement) => {
    if (/^(graph|node|edge)\s*\[/i.test(statement)) {
      return;
    }

    if (statement.includes("->")) {
      const attrs = parseAttrs(statement);
      const edgeText = stripAttrsFromStatement(statement);
      const edgeParts = edgeText.split("->").map((part) => normalizeId(part));

      for (let index = 0; index < edgeParts.length - 1; index += 1) {
        const source = edgeParts[index];
        const target = edgeParts[index + 1];
        if (!source || !target) {
          continue;
        }

        edges.push({
          id: buildEdgeId(source, target, edges.length),
          source,
          target,
          cardinality: attrs.cardinality
        });
      }

      return;
    }

    const attrs = parseAttrs(statement);
    const id = normalizeId(stripAttrsFromStatement(statement));

    if (!id || !attrs.kind) {
      return;
    }

    if (!validKinds.includes(attrs.kind as ErDtoNodeKind)) {
      throw new Error(`节点 ${id} 的 kind 不支持：${attrs.kind}`);
    }

    nodeById.set(id, {
      id,
      kind: attrs.kind as ErDtoNodeKind,
      label: attrs.label || id,
      entityId: attrs.entity
    });
  });

  if (!nodeById.size) {
    throw new Error('未识别到 ER 节点，请使用 kind="entity"、kind="attribute" 或 kind="relationship"');
  }

  for (const node of nodeById.values()) {
    if (node.kind === "attribute" && node.entityId) {
      const hasExplicitAttributeEdge = edges.some(
        (edge) =>
          (edge.source === node.entityId && edge.target === node.id) ||
          (edge.source === node.id && edge.target === node.entityId)
      );

      if (!hasExplicitAttributeEdge) {
        edges.push({
          id: buildEdgeId(node.entityId, node.id, edges.length),
          source: node.entityId,
          target: node.id
        });
      }
    }
  }

  const knownNodeIds = new Set(nodeById.keys());
  const unknownEdge = edges.find((edge) => !knownNodeIds.has(edge.source) || !knownNodeIds.has(edge.target));
  if (unknownEdge) {
    throw new Error(`连线引用了未定义节点：${unknownEdge.source} -> ${unknownEdge.target}`);
  }

  return {
    nodes: Array.from(nodeById.values()),
    edges,
    layout: {}
  };
};
