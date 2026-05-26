import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType
} from "docx";
import { buildTableCaption, buildTableDescription, normalizeChapter } from "./formatter";
import { TableSchema } from "../../types/sql-table";

const noBorder = {
  style: BorderStyle.NONE,
  size: 0,
  color: "FFFFFF"
};

const lineBorder = {
  style: BorderStyle.SINGLE,
  size: 12,
  color: "000000"
};

const thinBorder = {
  style: BorderStyle.SINGLE,
  size: 8,
  color: "000000"
};

const COLUMN_WIDTHS = [2200, 1800, 1000, 900, 900, 4300];

const makeCell = (
  text: string,
  rowType: "header" | "middle" | "last",
  width?: number
): TableCell => {
  const isHeader = rowType === "header";
  
  const borderTop = isHeader ? lineBorder : noBorder;
  const borderBottom = isHeader 
    ? thinBorder 
    : (rowType === "last" ? lineBorder : noBorder);

  return new TableCell({
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({
            text,
            bold: isHeader,
            size: 21
          })
        ]
      })
    ],
    borders: {
      top: borderTop,
      bottom: borderBottom,
      left: noBorder,
      right: noBorder
    },
    width: width
      ? {
          size: width,
          type: WidthType.DXA
        }
      : undefined
  });
};

const makeTable = (table: TableSchema): Table => {
  const header = new TableRow({
    children: ["字段名", "类型", "长度", "主键", "非空", "说明"].map((text, index) =>
      makeCell(text, "header", COLUMN_WIDTHS[index])
    )
  });

  const rows = table.columns.map((column, rowIndex) => {
    const isLast = rowIndex === table.columns.length - 1;
    const rowType = isLast ? "last" : "middle";
    return new TableRow({
      children: [
        column.name,
        column.dataType,
        column.length ?? "-",
        column.isPrimaryKey ? "Y" : "",
        column.isNullable ? "N" : "Y",
        column.comment ?? ""
      ].map((text, cellIndex) => makeCell(text, rowType, COLUMN_WIDTHS[cellIndex]))
    });
  });

  return new Table({
    layout: TableLayoutType.FIXED,
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    },
    columnWidths: COLUMN_WIDTHS,
    rows: [header, ...rows],
    borders: {
      top: lineBorder,
      bottom: lineBorder,
      left: noBorder,
      right: noBorder,
      insideHorizontal: noBorder,
      insideVertical: noBorder
    }
  });
};

export const exportTablesToWord = async (tables: TableSchema[], chapterInput: string): Promise<void> => {
  if (!tables.length) {
    throw new Error("暂无可导出的三线表数据");
  }

  const chapter = normalizeChapter(chapterInput);
  const children = tables.flatMap((table, index) => [
    new Paragraph({
      children: [new TextRun({ text: buildTableDescription(table), size: 21 })],
      spacing: { after: 120 }
    }),
    new Paragraph({
      children: [new TextRun({ text: buildTableCaption(table, chapter, index), bold: true, size: 21 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 }
    }),
    makeTable(table),
    new Paragraph({ text: "", spacing: { after: 260 } })
  ]);

  const doc = new Document({
    sections: [
      {
        children
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `三线表-${Date.now()}.docx`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
};
