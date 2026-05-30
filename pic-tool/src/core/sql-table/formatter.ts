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
  const name = table.tableComment?.trim() || table.tableName;
  return `表 ${chapter}.${tableIndex + 1} ${name}`;
};

export const buildTableDescription = (table: TableSchema): string => {
  const tableName = table.tableComment?.trim() || table.tableName;
  const fields = table.columns
    .map((column) => column.comment?.trim() || column.name)
    .join("、");
  return `${tableName}有 ${fields} 等字段。`;
};
