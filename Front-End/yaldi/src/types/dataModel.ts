// DTO 모델 타입 정의 (통합)

export type DataModelType = 'DTO_REQUEST' | 'DTO_RESPONSE' | 'ENTITY';

export type SyncStatus = 'IN_SYNC' | 'INVALID' | 'OUT_OF_SYNC';

export interface DataModelCode {
  java: string;
  typescript: string;
}

export interface DataModelColumn {
  columnKey: number;
  tableKey: number;
  tableName: string;
  logicalName: string;
  physicalName: string;
  dataType: string;
  dataDetail: string[] | null;
  isNullable: boolean;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isUnique: boolean;
  alias: string;
}

export interface RelatedTable {
  tableKey: number;
  physicalName: string;
  logicalName: string;
  displayName: string;
}

// 통합 DTO 모델 타입
export interface DataModel {
  modelKey: number;
  projectKey: number;
  name: string;
  type: DataModelType;
  syncStatus: SyncStatus;
  syncMessage: string;
  lastSyncedAt: string;
  relatedTables: RelatedTable[];
  createdAt: string;
  updatedAt: string;
  
  // 상세 조회에만 있는 필드들 (선택적)
  code?: DataModelCode;
  columns?: DataModelColumn[];
  
  // 목록 조회에만 있는 필드 (선택적)
  columnCount?: number;
}