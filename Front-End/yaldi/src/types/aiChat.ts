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

// AI Chat 히스토리 응답 타입
export interface AiChatHistoryResponse {
  projectKey: number;
  totalCount: number;
  messages: AiChatHistoryMessage[];
}

// AI Chat 히스토리 메시지 타입
export interface AiChatHistoryMessage {
  message: string;
  // 필요한 경우 추가 필드를 여기에 정의
}
