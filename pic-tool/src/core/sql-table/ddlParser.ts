import { TableColumn, TableSchema } from "../../types/sql-table";

const normalizeIdentifier = (value: string): string => value.replace(/`/g, "").trim();

const splitTopLevel = (input: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let start = 0;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const prev = i > 0 ? input[i - 1] : "";

    if (char === "'" && !inDouble && prev !== "\\") {
      inSingle = !inSingle;
      continue;
    }

    if (char === '"' && !inSingle && prev !== "\\") {
      inDouble = !inDouble;
      continue;
    }

    if (inSingle || inDouble) {
      continue;
    }

    if (char === "(") {
      depth += 1;
      continue;
    }

    if (char === ")") {
      depth -= 1;
      continue;
    }

    if (char === "," && depth === 0) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }

  const rest = input.slice(start).trim();
  if (rest) {
    parts.push(rest);
  }

  return parts;
};

const findMatchingParen = (text: string, openIndex: number): number => {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = openIndex; i < text.length; i += 1) {
    const char = text[i];
    const prev = i > 0 ? text[i - 1] : "";

    if (char === "'" && !inDouble && prev !== "\\") {
      inSingle = !inSingle;
      continue;
    }

    if (char === '"' && !inSingle && prev !== "\\") {
      inDouble = !inDouble;
      continue;
    }

    if (inSingle || inDouble) {
      continue;
    }

    if (char === "(") {
      depth += 1;
      continue;
    }

    if (char === ")") {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }

  return -1;
};

const parseColumnLine = (line: string): TableColumn | null => {
  if (/^(PRIMARY\s+KEY|UNIQUE\s+KEY|UNIQUE\s+INDEX|KEY|INDEX|CONSTRAINT|FOREIGN\s+KEY)\b/i.test(line)) {
    return null;
  }

  const columnMatch = line.match(/^`?([a-zA-Z0-9_]+)`?\s+([a-zA-Z]+(?:\s*\([^)]*\))?(?:\s+unsigned)?(?:\s+zerofill)?)/i);
  if (!columnMatch) {
    return null;
  }

  const name = normalizeIdentifier(columnMatch[1]);
  const fullType = columnMatch[2].trim();
  const lengthMatch = fullType.match(/\(([^)]*)\)/);
  let length = lengthMatch?.[1]?.trim();
  const dataType = fullType.replace(/\([^)]*\)/, "").trim();

  const lowerType = dataType.toLowerCase();
  if (lowerType === "datetime") {
    length = undefined;
  } else if (!length) {
    if (lowerType === "bigint") {
      length = "20";
    } else if (lowerType === "tinyint") {
      length = "1";
    }
  }

  const isNullable = !/\bNOT\s+NULL\b/i.test(line);
  const defaultMatch = line.match(/\bDEFAULT\s+((?:'[^']*')|(?:"[^"]*")|(?:[^\s,]+))/i);
  const commentMatch = line.match(/\bCOMMENT\s+'([^']*)'/i);

  return {
    name,
    dataType,
    length,
    isPrimaryKey: false,
    isNullable,
    defaultValue: defaultMatch ? defaultMatch[1].replace(/^['"]|['"]$/g, "") : undefined,
    comment: commentMatch?.[1]
  };
};

export const parseMySqlDdl = (sqlText: string): TableSchema[] => {
  const sql = sqlText.trim();
  if (!sql) {
    throw new Error("SQL 不能为空");
  }

  const results: TableSchema[] = [];
  const createRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?((?:`[^`]+`|[a-zA-Z0-9_]+)(?:\.(?:`[^`]+`|[a-zA-Z0-9_]+))?)\s*\(/gi;

  let match = createRegex.exec(sql);
  while (match) {
    const tableRaw = match[1];
    const openIndex = createRegex.lastIndex - 1;
    const closeIndex = findMatchingParen(sql, openIndex);

    if (closeIndex < 0) {
      throw new Error(`表 ${tableRaw} 解析失败：缺少闭合括号`);
    }

    const columnBlock = sql.slice(openIndex + 1, closeIndex);
    const tailStart = closeIndex + 1;
    let tailEnd = sql.indexOf(";", tailStart);
    if (tailEnd < 0) {
      tailEnd = sql.length;
    }

    const tableTail = sql.slice(tailStart, tailEnd);
    const tableComment =
      tableTail.match(/\bCOMMENT\s*=\s*'([^']*)'/i)?.[1] ??
      tableTail.match(/\bCOMMENT\s+['"]([^'"]*)['"]/i)?.[1];

    const rawItems = splitTopLevel(columnBlock);
    const columns: TableColumn[] = rawItems
    .map((item) => parseColumnLine(item))
    .filter((column): column is TableColumn => column !== null);

    if (!columns.length) {
      throw new Error(`表 ${tableRaw} 未解析到字段，请检查 DDL`);
    }

    const primaryKeys = new Set<string>();
    for (const item of rawItems) {
      const pkMatch = item.match(/^PRIMARY\s+KEY\s*\(([^)]*)\)/i);
      if (!pkMatch) {
        continue;
      }

      const keys = pkMatch[1]
        .split(",")
        .map((key) => normalizeIdentifier(key))
        .filter(Boolean);

      keys.forEach((key) => primaryKeys.add(key));
    }

    const normalizedColumns = columns.map((column) => ({
      ...column,
      isPrimaryKey: primaryKeys.has(column.name) || column.isPrimaryKey
    }));

    results.push({
      tableName: normalizeIdentifier(tableRaw),
      tableComment,
      columns: normalizedColumns
    });

    createRegex.lastIndex = tailEnd + 1;
    match = createRegex.exec(sql);
  }

  if (!results.length) {
    throw new Error("未识别到 CREATE TABLE 语句，请粘贴 MySQL DDL");
  }

  return results;
};
