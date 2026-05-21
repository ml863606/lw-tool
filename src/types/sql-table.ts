export type TableColumn = {
  name: string;
  dataType: string;
  length?: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
  defaultValue?: string;
  comment?: string;
};

export type TableSchema = {
  tableName: string;
  tableComment?: string;
  columns: TableColumn[];
};
