export type ErField = {
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  comment?: string;
};

export type ErEntity = {
  id: string;
  tableName: string;
  tableComment?: string;
  fields: ErField[];
};

export type ErRelation = {
  id: string;
  fromEntityId: string;
  toEntityId: string;
  fromFieldNames: string[];
  toFieldNames: string[];
  relationType: "one_to_many" | "unknown";
  source: "explicit_fk";
};

export type ErGraph = {
  entities: ErEntity[];
  relations: ErRelation[];
};
