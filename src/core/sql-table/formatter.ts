import { TableSchema } from "../../types/sql-table";

export const normalizeChapter = (chapterInput: string): string => {
  const trimmed = chapterInput.trim();
  return trimmed || "1";
};

export const buildTableCaption = (
  table: TableSchema,
  chapterInput: string,
  tableIndex: number
): string => {
  const chapter = normalizeChapter(chapterInput);
  const suffix = table.tableComment ? `（${table.tableComment}）` : "";
  return `表${chapter}.${tableIndex + 1} ${table.tableName}${suffix}`;
};

export const buildTableDescription = (table: TableSchema): string => {
  const fieldPairs = table.columns
    .map((column) => `${column.name}${column.comment?.trim() || "未备注"}`)
    .join("、");

  return `${table.tableName}表有${table.columns.length}个字段：${fieldPairs}`;
};
