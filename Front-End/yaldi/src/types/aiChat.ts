// AI Chat 컬럼 타입
export interface AiChatColumn {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
  comment: string;
}

// AI Chat 테이블 타입
export interface AiChatTable {
  physicalName: string;
  logicalName: string;
  columns: AiChatColumn[];
}

// AI Chat 스키마 데이터 타입
export interface AiChatSchemaData {
  tables: AiChatTable[];
  relationships: unknown[];
}

// AI Chat 요청 타입
export interface AiChatRequest {
  projectKey: number;
  message: string;
  schemaData: AiChatSchemaData;
}

// AI Chat 응답 타입
export interface AiChatResponse {
  message: string;
}
