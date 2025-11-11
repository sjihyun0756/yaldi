import type { WorkspaceTableColumn } from '../pages/workspace/WorkSpace';

export type DataModelType = 'entity' | 'requestDto' | 'responseDto';

export interface DataModelField {
  tableId?: string;
  columnId?: string;
  logicalName: string;
  physicalName: string;
  dataType: string;
  allowNull?: string;
  comment?: string;
}

export interface DtoColumnInfo extends WorkspaceTableColumn {
  sourceTableId: string;
  sourceTableName: string;
  sourceTableIdentifier: string;
}

export interface DataModelItem {
  dataModelKey: number;
  name: string;
  type: DataModelType;
  description: string;
  relatedEntities: string[];
  createAt: Date;
  updatedAt?: Date;
  typeScript: string;
  java: string;
  sourceTableName?: string;
  fields?: DtoColumnInfo[];
}
