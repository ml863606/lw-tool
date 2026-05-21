import { ErEntity, ErField, ErGraph, ErRelation } from "../../types/er";

type TableParseResult = {
  tableName: string;
  tableComment?: string;
  fields: ErField[];
  fkConstraints: Array<{
    fromFieldNames: string[];
    targetTableName: string;
    toFieldNames: string[];
  }>;
};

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

const parseColumnLine = (line: string): ErField | null => {
  if (/^(PRIMARY\s+KEY|UNIQUE\s+KEY|UNIQUE\s+INDEX|KEY|INDEX|CONSTRAINT|FOREIGN\s+KEY)\b/i.test(line)) {
    return null;
  }

  const columnMatch = line.match(/^`?([a-zA-Z0-9_]+)`?\s+([a-zA-Z]+(?:\s*\([^)]*\))?(?:\s+unsigned)?(?:\s+zerofill)?)/i);
  if (!columnMatch) {
    return null;
  }

  const name = normalizeIdentifier(columnMatch[1]);
  const fullType = columnMatch[2].trim();
  const isNullable = !/\bNOT\s+NULL\b/i.test(line);
  const commentMatch = line.match(/\bCOMMENT\s+'([^']*)'/i);

  return {
    name,
    dataType: fullType,
    isPrimaryKey: false,
    isForeignKey: false,
    isNullable,
    comment: commentMatch?.[1]
  };
};

const parseForeignKeyLine = (
  line: string
): {
  fromFieldNames: string[];
  targetTableName: string;
  toFieldNames: string[];
} | null => {
  const fkMatch = line.match(
    /(?:CONSTRAINT\s+`?[^`\s]+`?\s+)?FOREIGN\s+KEY\s*\(([^)]*)\)\s+REFERENCES\s+((?:`[^`]+`|[a-zA-Z0-9_]+)(?:\.(?:`[^`]+`|[a-zA-Z0-9_]+))?)\s*\(([^)]*)\)/i
  );

  if (!fkMatch) {
    return null;
  }

  const fromFieldNames = fkMatch[1]
    .split(",")
    .map((item) => normalizeIdentifier(item))
    .filter(Boolean);

  const toFieldNames = fkMatch[3]
    .split(",")
    .map((item) => normalizeIdentifier(item))
    .filter(Boolean);

  if (!fromFieldNames.length || !toFieldNames.length) {
    return null;
  }

  return {
    fromFieldNames,
    targetTableName: normalizeIdentifier(fkMatch[2]),
    toFieldNames
  };
};

const parseTables = (sqlText: string): TableParseResult[] => {
  const sql = sqlText.trim();
  if (!sql) {
    throw new Error("SQL 不能为空");
  }

  const createRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?((?:`[^`]+`|[a-zA-Z0-9_]+)(?:\.(?:`[^`]+`|[a-zA-Z0-9_]+))?)\s*\(/gi;
  const tables: TableParseResult[] = [];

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
    const fields = rawItems.map((item) => parseColumnLine(item)).filter((item): item is ErField => item !== null);

    if (!fields.length) {
      throw new Error(`表 ${tableRaw} 未解析到字段，请检查 DDL`);
    }

    const primaryKeys = new Set<string>();
    const fkConstraints: TableParseResult["fkConstraints"] = [];

    for (const item of rawItems) {
      const pkMatch = item.match(/^PRIMARY\s+KEY\s*\(([^)]*)\)/i);
      if (pkMatch) {
        const keys = pkMatch[1]
          .split(",")
          .map((key) => normalizeIdentifier(key))
          .filter(Boolean);

        keys.forEach((key) => primaryKeys.add(key));
      }

      const fk = parseForeignKeyLine(item);
      if (fk) {
        fkConstraints.push(fk);
      }
    }

    const fkFieldSet = new Set<string>();
    fkConstraints.forEach((fk) => fk.fromFieldNames.forEach((name) => fkFieldSet.add(name)));

    tables.push({
      tableName: normalizeIdentifier(tableRaw),
      tableComment,
      fields: fields.map((field) => ({
        ...field,
        isPrimaryKey: primaryKeys.has(field.name),
        isForeignKey: fkFieldSet.has(field.name)
      })),
      fkConstraints
    });

    createRegex.lastIndex = tailEnd + 1;
    match = createRegex.exec(sql);
  }

  if (!tables.length) {
    throw new Error("未识别到 CREATE TABLE 语句，请粘贴 MySQL DDL");
  }

  return tables;
};

export const parseMySqlDdlToErGraph = (sqlText: string): ErGraph => {
  const parsedTables = parseTables(sqlText);

  const entities: ErEntity[] = parsedTables.map((table) => ({
    id: table.tableName,
    tableName: table.tableName,
    tableComment: table.tableComment,
    fields: table.fields
  }));

  const entityIdSet = new Set(entities.map((entity) => entity.id));

  const relations: ErRelation[] = parsedTables.flatMap((table) =>
    table.fkConstraints
      .filter((fk) => entityIdSet.has(fk.targetTableName))
      .map((fk, index) => ({
        id: `${table.tableName}-fk-${index}`,
        fromEntityId: table.tableName,
        toEntityId: fk.targetTableName,
        fromFieldNames: fk.fromFieldNames,
        toFieldNames: fk.toFieldNames,
        relationType: "one_to_many" as const,
        source: "explicit_fk" as const
      }))
  );

  return {
    entities,
    relations
  };
};
