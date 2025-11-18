/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { toPng } from 'html-to-image';
import { useAuthStore } from '../../stores/authStore';
import {
  DEFAULT_NOTE_COLOR,
  TABLE_COLOR_HEX_MAP,
} from './constants/colorOptions';
import {
  createTable as createTableApi,
  getTables as getTablesApi,
  deleteTable as deleteTableApi,
  createColumn as createColumnApi,
  deleteColumn as deleteColumnApi,
} from '../../apis/tableApi';
import type { WorkspaceMode } from './WorkspaceCanvas';
import { useAiDraftStore } from '../../stores/aiDraftStore';
import { apiController } from '../../apis/apiController';

export type SidebarTool =
  | 'cursor'
  | 'multi-select'
  | 'hand'
  | 'add-table'
  | 'memo'
  | '013-relation'
  | '01-relation-1'
  | '01-relation'
  | '13-relation'
  | '11-relation'
  | '1-relation'
  | 'import'
  | 'export';

export type WorkspaceTableColumn = {
  id: string;
  key?: number; // 백엔드 columnKey
  isKey: boolean;
  logicalName: string;
  physicalName: string;
  domain: string;
  dataType: string;
  allowNull: string;
  defaultValue: string;
  comment: string;
};

export type WorkspaceTableColor =
  | 'blue'
  | 'user2'
  | 'user3'
  | 'user4'
  | 'user5'
  | 'user6'
  | 'user7'
  | 'user8';

export type WorkspaceNote = {
  id: string;
  x: number;
  y: number;
  content: string;
  color: WorkspaceTableColor;
};

export type RelationType = 'identifying' | 'non-identifying';

export type WorkspaceRelation = {
  id: string;
  sourceTableId: string;
  targetTableId: string;
  type: RelationType;
  cardinality: '1' | '11' | '13' | '01' | '01-1' | '013';
};

export type WorkspaceTable = {
  id: string;
  key?: number; // 백엔드 tableKey
  name: string;
  identifier: string;
  x: number;
  y: number;
  color: WorkspaceTableColor;
  columns: WorkspaceTableColumn[];
  isLocked?: boolean; // 다른 사용자가 편집 중인지 여부
  lockedBy?: { userEmail: string; userName: string }; // 락을 보유한 사용자 정보
};

export type WorkspaceSnapshot = {
  id: string;
  name: string;
  createdAt: number;
  tables: WorkspaceTable[];
  notes: WorkspaceNote[];
  relations: WorkspaceRelation[];
  pan: { x: number; y: number };
  zoom: number;
  previewDataUrl: string | null;
  createdBy: {
    id: string;
    name: string;
    avatarColor?: string;
  } | null;
};

// --------------- ai 초안 처리 -------------------
// interface ServerColumn {
//   name: string;
//   type: string;
//   constraints: string[]; // 예: "PRIMARY KEY", "NOT NULL"
// }

// interface ServerTable {
//   name: string;
//   columns: ServerColumn[];
//   indexes: (string | { name: string; column: string })[];
// }

// interface ServerRelation {
//   fromTable: string;
//   toTable: string;
//   fromColumn: string;
//   toColumn: string;
//   type: string;
// }

// interface ServerGeneratedSchema {
//   tables: ServerTable[];
//   relations: ServerRelation[];
// }

// interface ServerAgentThought {
//   step: string;
//   timestamp: string;
//   result: string;
// }

// interface ServerResponseResult {
//   mode: string;
//   explanation: string;
//   similarity_score: number;
//   generated_schema: ServerGeneratedSchema;
//   sql_script: string;
//   agent_thoughts: ServerAgentThought[];
// }

// interface ServerAPIResponse {
//   isSuccess: boolean;
//   code: string;
//   message: string;
//   result: ServerResponseResult;
// }

// // 2. 프론트엔드(Workspace)에서 필요한 구조 정의 (목표 형식)
// interface FrontendColumn {
//   id: string; // `column-${col.name}` (name 대신 key를 사용해야 하지만, 현재 데이터에 key가 없어 name 사용)
//   // key: number; // 실제 백엔드 키를 받아야 함
//   isKey: boolean; // PRIMARY KEY 여부
//   logicalName: string; // 사용되지 않으므로 physicalName으로 대체
//   physicalName: string; // 컬럼 이름
//   domain: string; // 현재 데이터에 없음 (빈 문자열)
//   dataType: string; // 데이터 타입
//   // allowNull: 'Y' | 'N'; // NOT NULL 여부
//   allowNull: string;
//   defaultValue: string; // DEFAULT 값
//   comment: string; // 현재 데이터에 없음 (빈 문자열)
// }

// interface FrontendTable {
//   id: string; // `table-${table.name}`
//   name: string;
//   columns: FrontendColumn[];
//   // 여기에 ERD 렌더링에 필요한 x, y, color 등이 추가될 수 있음
// }

// interface ParsedData {
//   explanation: string;
//   sqlScript: string;
//   agentThoughts: ServerAgentThought[];
//   tables: FrontendTable[];
//   // relations는 필요에 따라 추가 파싱 가능
// }
// ---------------------------------------------------------

interface WorkspaceContextValue {
  projectKey?: number;
  activeTool: SidebarTool;
  setActiveTool: (tool: SidebarTool) => void;
  tables: WorkspaceTable[];
  zoom: number;
  setZoom: Dispatch<SetStateAction<number>>;
  pan: { x: number; y: number };
  setPan: Dispatch<SetStateAction<{ x: number; y: number }>>;
  replaceTables: (
    tables: WorkspaceTable[],
    options?: { resetView?: boolean },
  ) => void;
  createTable: (name: string) => void;
  addTableFromWebSocket: (table: WorkspaceTable) => void;
  updateTableFromWebSocket: (table: WorkspaceTable) => void;
  removeTableFromWebSocket: (tableKey: number) => void;
  addColumnFromWebSocket: (tableKey: number, column: WorkspaceTableColumn) => void;
  updateColumnFromWebSocket: (tableKey: number, column: WorkspaceTableColumn) => void;
  updateColumnByKeyFromWebSocket: (column: WorkspaceTableColumn) => void;
  removeColumnFromWebSocket: (columnKey: number) => void;
  duplicateTable: (tableId: string) => void;
  updateTableName: (tableId: string, name: string) => void;
  updateTableIdentifier: (tableId: string, identifier: string) => void;
  updateTableColor: (tableId: string, color: WorkspaceTableColor) => void;
  addKeyColumn: (tableId: string) => void;
  addColumn: (tableId: string) => void;
  updateTableColumn: (
    tableId: string,
    columnId: string,
    updates: Partial<WorkspaceTableColumn>,
  ) => void;
  reorderTableColumn: (
    tableId: string,
    columnId: string,
    targetIndex: number,
  ) => void;
  deleteTableColumn: (tableId: string, columnId: string) => void;
  updateTablePosition: (
    tableId: string,
    position: { x: number; y: number },
  ) => void;
  deleteTable: (tableId: string) => void;
  notes: WorkspaceNote[];
  createNote: (position: { x: number; y: number }) => WorkspaceNote;
  updateNote: (noteId: string, updates: Partial<WorkspaceNote>) => void;
  deleteNote: (noteId: string) => void;
  relations: WorkspaceRelation[];
  createRelation: (
    sourceTableId: string,
    targetTableId: string,
    type: RelationType,
    cardinality: WorkspaceRelation['cardinality'],
  ) => void;
  deleteRelation: (relationId: string) => void;
  snapshots: WorkspaceSnapshot[];
  createSnapshot: (name?: string) => WorkspaceSnapshot | null;
  restoreSnapshot: (snapshotId: string) => void;
  deleteSnapshot: (snapshotId: string) => void;
  registerWorkspaceCanvas: (element: HTMLDivElement | null) => void;
  lockTable: (tableId: string) => boolean;
  unlockTable: (tableId: string) => void;
  setTableLockState: (
    tableId: string,
    isLocked: boolean,
    lockedBy?: { userEmail: string; userName: string },
  ) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

const DEFAULT_IDENTIFIER = 'Untitled';

const cloneTables = (tables: WorkspaceTable[]): WorkspaceTable[] =>
  tables.map((table) => ({
    ...table,
    columns: table.columns.map((column) => ({ ...column })),
  }));

const cloneNotes = (notes: WorkspaceNote[]): WorkspaceNote[] =>
  notes.map((note) => ({
    ...note,
    color: note.color ?? DEFAULT_NOTE_COLOR,
  }));

interface WorkspaceProviderProps {
  children: React.ReactNode;
  mode: WorkspaceMode;
  initialProjectKey?: number; // URL에서 넘어온 projectKey (있을 수도, 없을 수도 있음)
  // viewId?: string;           // 뷰어 모드일 때 넘어온 viewId
}

export const WorkspaceProvider: React.FC<WorkspaceProviderProps> = ({
  children,
  mode,
  initialProjectKey,
  // viewId
}) => {
  // Context 내에서 사용할 projectKey 상태. 초기값은 prop으로 받은 값.
  const projectKey = initialProjectKey;
  const isViewMode = mode === 'view';
  const [activeTool, setActiveToolState] = useState<SidebarTool>('cursor');
  const [tables, setTables] = useState<WorkspaceTable[]>([]);
  const [notes, setNotes] = useState<WorkspaceNote[]>([]);
  const [relations, setRelations] = useState<WorkspaceRelation[]>([]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [snapshots, setSnapshots] = useState<WorkspaceSnapshot[]>([]);
  const [workspaceCanvas, setWorkspaceCanvas] = useState<HTMLDivElement | null>(
    null,
  );
  const currentUser = useAuthStore((state) => state.currentUser);
  const [myLockedTables, setMyLockedTables] = useState<Set<number>>(new Set()); // 내가 락을 건 테이블들 (tableKey)
  const { isAiAssistNeed, aiDraftData, clearAiDraftData } = useAiDraftStore();
  const [isAiAssistLoading, setIsAiAssistLoading] = useState<boolean>(false);

  //   /**
  // * 주어진 서버 응답으로부터 사용자에게 보여줄 데이터를 추출하고 프론트엔드 형식으로 변환합니다.
  // * 요청된 WorkspaceTable 및 WorkspaceTableColumn 타입을 준수합니다.
  // * @param response 서버 응답 JSON 객체
  // * @returns ParsedData 객체
  // */
  //   const parseErdResponse = (response: ServerAPIResponse): ParsedData => {
  //     const result = response.result;
  //     const generatedSchema = result.generated_schema;

  //     // 1. Table 데이터 변환
  //     const frontendTables: WorkspaceTable[] = generatedSchema.tables.map((table) => {
  //       // 1-1. 컬럼 데이터 변환
  //       // parseErdResponse 함수 내부, 컬럼 변환 부분 수정

  //       const frontendColumns: WorkspaceTableColumn[] = table.columns.map((col) => {
  //         // ... (isPrimaryKey, isNullable 로직 유지) ...
  //         const isPrimaryKey = col.constraints.includes('PRIMARY KEY');
  //         const isNullable = !col.constraints.includes('NOT NULL');

  //         // ⭐ DEFAULT 값 추출 로직 강화
  //         const defaultValueConstraint = col.constraints.find((c) => c.toUpperCase().startsWith('DEFAULT'));

  //         let defaultValue = '';
  //         if (defaultValueConstraint) {
  //           // "DEFAULT [값]" 형태에서 [값] 부분만 추출하고 공백, 따옴표 등을 정리
  //           defaultValue = defaultValueConstraint
  //             .replace(/DEFAULT/i, '') // 'DEFAULT' 키워드 제거
  //             .trim()
  //             .replace(/^['"]|['"]$/g, '') // 앞뒤의 따옴표나 홑따옴표 제거
  //             .toUpperCase(); // SQL 함수는 대문자로 통일 (예: CURRENT_DATE)
  //         }

  //         return {
  //           // ... (id, key, isKey, logicalName, physicalName, domain, dataType, allowNull 유지)
  //           id: `column-${table.name}-${col.name}`,
  //           key: undefined,
  //           isKey: isPrimaryKey,
  //           logicalName: col.name.replace(/_/g, ' '),
  //           physicalName: col.name,
  //           domain: '',
  //           dataType: col.type,
  //           allowNull: isNullable ? 'Y' : 'N',

  //           // ⭐ 개선된 defaultValue 적용
  //           defaultValue: defaultValue,
  //           comment: '',
  //         } as WorkspaceTableColumn;
  //       });

  //       // ... (WorkspaceTable 반환 로직 유지)

  //       return {
  //         id: `table-${table.name}`,
  //         key: undefined, // 백엔드 key 없음
  //         name: table.name,
  //         identifier: table.name, // 현재 응답에 identifier가 없어 name 사용
  //         x: 0, // 초기 위치 설정
  //         y: 0, // 초기 위치 설정
  //         color: 'blue', // 임의의 기본 색상 설정
  //         columns: frontendColumns,
  //       } as WorkspaceTable;
  //     });

  //     return {
  //       explanation: result.explanation,
  //       sqlScript: result.sql_script,
  //       agentThoughts: result.agent_thoughts,
  //       tables: frontendTables,
  //     };
  //   };

  useEffect(() => {
    if (!isAiAssistNeed || isViewMode) return;

    const createERDDraftWithAi = async () => {
      setIsAiAssistLoading(true);
      console.log('ai 초안 생성 요청 보냄.', aiDraftData);
      try {
        const response = await apiController({
          url: '/api/v1/erd-generation',
          method: 'post',
          data: {
            projectName: aiDraftData?.projectDescription,
            projectDescription: aiDraftData?.projectDescription,
            userPrompt: aiDraftData?.userPrompt,
          },
          timeout: 5 * 60 * 1000, // 5분까지 기다려보자.
        });

        console.log('ai 초안 생성 성공.', response);
        // 테스트 중이라 초기화 안 함.
        clearAiDraftData();

        // console.log("ai초안 파싱 결과", parseErdResponse(response));
        // console.log(response.data.result.explanation);
        // const explanation = response.data.result.explanation;
        // const generatedSchema = response.data.result.generated_schema;
        // const sqlScript = response.data.result.sql_schema;
        // // 무쓸모
        // // const agentThoughts = response.data.result.agent_thoughts;
        // const validationReport = response.data.result.validation_report;
        // // indexes:item[], caching: item[], partitioning: item[],
        // const optimizationSuggestions = response.data.result.optimization_suggestions;
      } catch (err) {
        console.log('ai 초안 생성 실패:', err);
      } finally {
        setIsAiAssistLoading(false);
      }
    };

    createERDDraftWithAi();
  }, [
    aiDraftData,
    isAiAssistLoading,
    clearAiDraftData,
    isAiAssistNeed,
    isViewMode,
  ]);

  // 테이블 조회 API 호출
  useEffect(() => {
    if (isAiAssistNeed || isViewMode) return;

    const fetchTables = async () => {
      if (!projectKey) {
        console.error('프로젝트 키가 없습니다.');
        return;
      }

      try {
        const data = await getTablesApi(projectKey);
        console.log('테이블 조회 결과:', data);

        // 백엔드 데이터를 프론트엔드 형식으로 변환
        const convertedTables: WorkspaceTable[] = data.tables.map((table) => {
          // 해당 테이블의 컬럼들 찾기
          const tableColumns = data.columns
            .filter((col) => col.tableKey === table.tableKey)
            .map((col) => ({
              id: `column-${col.columnKey}`,
              key: col.columnKey,
              isKey: col.isPrimaryKey,
              logicalName: col.logicalName || 'Logical Name',
              physicalName: col.physicalName || 'Physical Name',
              domain: '', // 백엔드에 없는 필드
              dataType: col.dataType || 'VARCHAR',
              allowNull: col.isNullable ? 'Y' : 'N',
              defaultValue: col.defaultValue || 'Default Value',
              comment: col.comment || 'Comment',
            }));

          // colorHex를 WorkspaceTableColor로 변환
          const getColorFromHex = (hex: string): WorkspaceTableColor => {
            const normalizedHex = hex.toUpperCase();
            const colorEntry = Object.entries(TABLE_COLOR_HEX_MAP).find(
              ([, value]) =>
                value.replace('#', '').toUpperCase() === normalizedHex,
            );
            return (colorEntry?.[0] as WorkspaceTableColor) || 'blue';
          };

          return {
            id: `table-${table.tableKey}`,
            key: table.tableKey,
            name: table.logicalName,
            identifier: table.physicalName,
            x: table.xposition,
            y: table.yposition,
            color: getColorFromHex(table.colorHex),
            columns: tableColumns,
          };
        });

        setTables(convertedTables);
      } catch (error) {
        console.error('테이블 조회 실패:', error);
      }
    };

    fetchTables();
  }, []);

  const setActiveTool = useCallback((tool: SidebarTool) => {
    setActiveToolState(tool);
  }, []);

  const replaceTables = useCallback(
    (
      nextTables: WorkspaceTable[],
      options: { resetView?: boolean } = { resetView: true },
    ) => {
      const shouldReset = options.resetView ?? true;
      setTables(cloneTables(nextTables));
      if (shouldReset) {
        setNotes([]);
      }
      if (shouldReset) {
        setPan({ x: 0, y: 0 });
        setZoom(1);
      }
    },
    [],
  );

  const createTable = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) {
        return;
      }

      // 기본 색상과 위치 계산
      const color: WorkspaceTableColor = 'blue';
      const xPosition = 200;
      const yPosition = 140;

      // 로컬에서 임시 테이블 생성 (즉시 UI 업데이트)
      const tempId = `table-${Date.now()}`;
      setTables((prev) => [
        ...prev,
        {
          id: tempId,
          name: trimmed,
          identifier: DEFAULT_IDENTIFIER,
          x: xPosition,
          y: yPosition,
          color,
          columns: [],
        },
      ]);

      // API 호출하여 서버에 테이블 생성
      try {
        if (!projectKey) {
          console.error('프로젝트 키가 없습니다.');
          return;
        }
        console.log('프로젝트키 :', projectKey);
        await createTableApi({
          projectKey,
          logicalName: trimmed,
          physicalName: 'untitled',
          xPosition,
          yPosition,
          colorHex: TABLE_COLOR_HEX_MAP[color].replace('#', '').toLowerCase(),
        });
      } catch (error) {
        console.error('테이블 생성 실패:', error);
        // 실패 시 로컬에서 생성한 테이블 제거
        setTables((prev) => prev.filter((table) => table.id !== tempId));
      }
    },
    [projectKey],
  );

  const addTableFromWebSocket = useCallback((table: WorkspaceTable) => {
    setTables((prev) => {
      // 이미 같은 tableKey를 가진 테이블이 있는지 확인
      const exists = prev.some((t) => t.key === table.key);
      if (exists) {
        console.log('테이블이 이미 존재합니다:', table.key);
        return prev;
      }
      return [...prev, table];
    });
  }, []);

  const updateTableFromWebSocket = useCallback((table: WorkspaceTable) => {
    setTables((prev) => {
      // key가 없는 임시 테이블을 찾아서 업데이트
      const tempTableIndex = prev.findIndex(
        (t) => !t.key && t.name === table.name,
      );
      if (tempTableIndex !== -1) {
        // 임시 테이블을 백엔드 데이터로 업데이트
        const updated = [...prev];
        updated[tempTableIndex] = {
          ...updated[tempTableIndex],
          ...table,
        };
        console.log('임시 테이블을 백엔드 데이터로 업데이트:', table.key);
        return updated;
      }
      // 임시 테이블을 찾지 못하면 그냥 추가
      console.log('임시 테이블을 찾지 못해 새로 추가:', table.key);
      return [...prev, table];
    });
  }, []);

  const removeTableFromWebSocket = useCallback((tableKey: number) => {
    setTables((prev) => {
      const filtered = prev.filter((t) => t.key !== tableKey);
      if (filtered.length === prev.length) {
        console.log('삭제할 테이블을 찾지 못함:', tableKey);
        return prev;
      }
      console.log('WebSocket으로 테이블 삭제:', tableKey);
      return filtered;
    });
  }, []);

  const addColumnFromWebSocket = useCallback(
    (tableKey: number, column: WorkspaceTableColumn) => {
      setTables((prev) =>
        prev.map((table) => {
          if (table.key !== tableKey) {
            return table;
          }
          const exists = table.columns.some((col) => col.key === column.key);
          if (exists) {
            console.log('컬럼이 이미 존재합니다:', column.key);
            return table;
          }
          console.log('WebSocket으로 컬럼 추가:', column.key);
          return {
            ...table,
            columns: [...table.columns, column],
          };
        }),
      );
    },
    [],
  );

  const updateColumnFromWebSocket = useCallback(
    (tableKey: number, column: WorkspaceTableColumn) => {
      setTables((prev) =>
        prev.map((table) => {
          if (table.key !== tableKey) {
            return table;
          }

          // 1. columnKey로 기존 컬럼 찾기 (다른 사용자가 수정한 경우)
          if (column.key) {
            const existingColumnIndex = table.columns.findIndex(
              (col) => col.key === column.key,
            );
            if (existingColumnIndex !== -1) {
              const updatedColumns = [...table.columns];
              updatedColumns[existingColumnIndex] = column;
              console.log('기존 컬럼을 WebSocket으로 업데이트:', column.key);
              return {
                ...table,
                columns: updatedColumns,
              };
            }
          }

          // 2. 임시 컬럼 찾기 (내가 생성한 컬럼에 key 할당)
          const tempColumnIndex = table.columns.findIndex(
            (col) => !col.key && col.logicalName === column.logicalName,
          );
          if (tempColumnIndex !== -1) {
            const updatedColumns = [...table.columns];
            updatedColumns[tempColumnIndex] = column;
            console.log('임시 컬럼을 백엔드 데이터로 업데이트:', column.key);
            return {
              ...table,
              columns: updatedColumns,
            };
          }

          console.log('컬럼을 찾지 못해 새로 추가:', column.key);
          return {
            ...table,
            columns: [...table.columns, column],
          };
        }),
      );
    },
    [],
  );

  const removeColumnFromWebSocket = useCallback((columnKey: number) => {
    setTables((prev) =>
      prev.map((table) => {
        const columnExists = table.columns.some((col) => col.key === columnKey);
        if (!columnExists) {
          return table;
        }
        console.log('WebSocket으로 컬럼 삭제:', columnKey);
        return {
          ...table,
          columns: table.columns.filter((col) => col.key !== columnKey),
        };
      }),
    );
  }, []);

  // columnKey만으로 컬럼 업데이트 (tableKey 없이)
  const updateColumnByKeyFromWebSocket = useCallback(
    (column: WorkspaceTableColumn) => {
      if (!column.key) {
        console.warn('columnKey가 없어서 업데이트할 수 없습니다.');
        return;
      }

      setTables((prev) =>
        prev.map((table) => {
          const columnIndex = table.columns.findIndex(
            (col) => col.key === column.key,
          );
          if (columnIndex === -1) {
            return table;
          }

          const updatedColumns = [...table.columns];
          updatedColumns[columnIndex] = column;
          console.log('WebSocket으로 컬럼 업데이트 (columnKey만):', column.key);
          return {
            ...table,
            columns: updatedColumns,
          };
        }),
      );
    },
    [],
  );

  const duplicateTable = useCallback((tableId: string) => {
    setTables((prev) => {
      const source = prev.find((table) => table.id === tableId);
      if (!source) {
        return prev;
      }

      const timestamp = Date.now();
      const newTableId = `table-${timestamp}-${Math.random()}`;
      const duplicatedColumns = source.columns.map((column, index) => ({
        ...column,
        id: `column-${timestamp}-${index}-${Math.random()}`,
      }));

      return [
        ...prev,
        {
          ...source,
          id: newTableId,
          name: `Copy of ${source.name}`,
          x: source.x + 32,
          y: source.y + 32,
          columns: duplicatedColumns,
        },
      ];
    });
  }, []);

  const updateTableName = useCallback((tableId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              name: trimmed,
            }
          : table,
      ),
    );
  }, []);

  const updateTableIdentifier = useCallback(
    (tableId: string, identifier: string) => {
      const trimmed = identifier.trim() || DEFAULT_IDENTIFIER;

      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                identifier: trimmed,
              }
            : table,
        ),
      );
    },
    [],
  );

  const addKeyColumn = useCallback(
    async (tableId: string) => {
      // 테이블 찾기
      const table = tables.find((t) => t.id === tableId);
      if (!table) {
        console.error('테이블을 찾을 수 없습니다:', tableId);
        return;
      }

      // 임시 컬럼 ID
      const tempColumnId = `column-${Date.now() + Math.random()}`;

      // 로컬에서 임시 컬럼 생성 (즉시 UI 업데이트)
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? {
                ...t,
                columns: [
                  ...t.columns,
                  {
                    id: tempColumnId,
                    isKey: true,
                    logicalName: 'Logical Name',
                    physicalName: 'Physical Name',
                    domain: '',
                    dataType: 'VARCHAR',
                    allowNull: 'Y',
                    defaultValue: '',
                    comment: '',
                  },
                ],
              }
            : t,
        ),
      );

      // 테이블에 백엔드 key가 있으면 API 호출
      if (table.key) {
        try {
          await createColumnApi(table.key, {
            isPrimaryKey: true,
            isForeignKey: false,
          });
          console.log('PK 컬럼 생성 API 호출 성공');
        } catch (error) {
          console.error('PK 컬럼 생성 실패:', error);
          // 실패 시 로컬에서 생성한 컬럼 제거
          setTables((prev) =>
            prev.map((t) =>
              t.id === tableId
                ? {
                    ...t,
                    columns: t.columns.filter((col) => col.id !== tempColumnId),
                  }
                : t,
            ),
          );
        }
      }
    },
    [tables],
  );

  const updateTableColumn = useCallback(
    (
      tableId: string,
      columnId: string,
      updates: Partial<WorkspaceTableColumn>,
    ) => {
      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                columns: table.columns.map((column) =>
                  column.id === columnId
                    ? {
                        ...column,
                        ...updates,
                      }
                    : column,
                ),
              }
            : table,
        ),
      );
    },
    [],
  );
  // 컬럼 추가
  const addColumn = useCallback(
    async (tableId: string) => {
      // 테이블 찾기
      const table = tables.find((t) => t.id === tableId);
      if (!table) {
        console.error('테이블을 찾을 수 없습니다:', tableId);
        return;
      }

      // 임시 컬럼 ID
      const tempColumnId = `column-${Date.now() + Math.random()}`;

      // 로컬에서 임시 컬럼 생성 (즉시 UI 업데이트)
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? {
                ...t,
                columns: [
                  ...t.columns,
                  {
                    id: tempColumnId,
                    isKey: false,
                    logicalName: 'Logical Name',
                    physicalName: 'Physical Name',
                    domain: '',
                    dataType: 'VARCHAR',
                    allowNull: 'Y',
                    defaultValue: '',
                    comment: '',
                  },
                ],
              }
            : t,
        ),
      );

      // 테이블에 백엔드 key가 있으면 API 호출
      if (table.key) {
        try {
          await createColumnApi(table.key, {
            isPrimaryKey: false,
            isForeignKey: false,
          });
          console.log('컬럼 생성 API 호출 성공');
        } catch (error) {
          console.error('컬럼 생성 실패:', error);
          // 실패 시 로컬에서 생성한 컬럼 제거
          setTables((prev) =>
            prev.map((t) =>
              t.id === tableId
                ? {
                    ...t,
                    columns: t.columns.filter((col) => col.id !== tempColumnId),
                  }
                : t,
            ),
          );
        }
      }
    },
    [tables],
  );

  const updateTableColor = useCallback(
    (tableId: string, color: WorkspaceTableColor) => {
      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                color,
              }
            : table,
        ),
      );
    },
    [],
  );

  const reorderTableColumn = useCallback(
    (tableId: string, columnId: string, targetIndex: number) => {
      setTables((prev) =>
        prev.map((table) => {
          if (table.id !== tableId) {
            return table;
          }

          const currentIndex = table.columns.findIndex(
            (column) => column.id === columnId,
          );
          if (currentIndex === -1 || table.columns.length <= 1) {
            return table;
          }

          const nextColumns = [...table.columns];
          const [movingColumn] = nextColumns.splice(currentIndex, 1);
          if (!movingColumn) {
            return table;
          }

          const clampedTarget = Math.max(
            0,
            Math.min(targetIndex, nextColumns.length),
          );
          nextColumns.splice(clampedTarget, 0, movingColumn);

          return {
            ...table,
            columns: nextColumns,
          };
        }),
      );
    },
    [],
  );

  const deleteTableColumn = useCallback(async (tableId: string, columnId: string) => {
    // columnKey를 먼저 찾기
    let columnKey: number | undefined;

    setTables((prev) => {
      const table = prev.find((t) => t.id === tableId);
      if (table) {
        const column = table.columns.find((c) => c.id === columnId);
        columnKey = column?.key;
      }

      return prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              columns: table.columns.filter((column) => column.id !== columnId),
            }
          : table,
      );
    });

    // API 호출
    if (columnKey) {
      try {
        await deleteColumnApi(columnKey);
      } catch (error) {
        console.error('컬럼 삭제 API 호출 실패:', error);
      }
    }
  }, []);

  const updateTablePosition = useCallback(
    (tableId: string, position: { x: number; y: number }) => {
      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                x: position.x,
                y: position.y,
              }
            : table,
        ),
      );
    },
    [],
  );
  // 테이블 삭제
  const deleteTable = useCallback(async (tableId: string) => {
    // setTables의 함수형 업데이트를 사용하여 table 찾기
    let tableKey: number | undefined;

    setTables((prev) => {
      const table = prev.find((t) => t.id === tableId);
      tableKey = table?.key;
      return prev.filter((table) => table.id !== tableId);
    });

    // API 호출
    if (tableKey) {
      try {
        await deleteTableApi(tableKey);
        console.log('테이블 삭제 성공:', tableKey);
      } catch (error) {
        console.error('테이블 삭제 실패:', error);
      }
    }
  }, []);

  const createNote = useCallback((position: { x: number; y: number }) => {
    const note: WorkspaceNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      x: position.x,
      y: position.y,
      content: '',
      color: DEFAULT_NOTE_COLOR,
    };
    setNotes((prev) => [...prev, note]);
    return note;
  }, []);

  const updateNote = useCallback(
    (noteId: string, updates: Partial<WorkspaceNote>) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === noteId
            ? {
                ...note,
                ...updates,
              }
            : note,
        ),
      );
    },
    [],
  );

  const deleteNote = useCallback((noteId: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
  }, []);

  const createRelation = useCallback(
    (
      sourceTableId: string,
      targetTableId: string,
      type: RelationType,
      cardinality: WorkspaceRelation['cardinality'],
    ) => {
      const newRelation: WorkspaceRelation = {
        id: `relation-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        sourceTableId,
        targetTableId,
        type,
        cardinality,
      };
      setRelations((prev) => [...prev, newRelation]);
    },
    [],
  );

  const deleteRelation = useCallback((relationId: string) => {
    setRelations((prev) =>
      prev.filter((relation) => relation.id !== relationId),
    );
  }, []);

  const createSnapshot = useCallback(
    (name?: string) => {
      const trimmedName = name?.trim();
      const snapshotId = `snapshot-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`;
      const snapshot: WorkspaceSnapshot = {
        id: snapshotId,
        name:
          trimmedName && trimmedName.length > 0
            ? trimmedName
            : `스냅샷 ${snapshots.length + 1}`,
        createdAt: Date.now(),
        tables: cloneTables(tables),
        notes: cloneNotes(notes),
        relations: relations.map((relation) => ({ ...relation })),
        pan: { ...pan },
        zoom,
        previewDataUrl: null,
        createdBy: currentUser
          ? {
              id: currentUser.userKey.toString(),
              name: currentUser.nickname,
              avatarColor: currentUser.avatarColor,
            }
          : null,
      };
      setSnapshots((prev) => [snapshot, ...prev]);
      const canvasElement = workspaceCanvas;
      if (canvasElement) {
        window.setTimeout(() => {
          toPng(canvasElement, {
            cacheBust: true,
            pixelRatio: window.devicePixelRatio ?? 1,
          })
            .then((dataUrl: string) => {
              setSnapshots((prev: WorkspaceSnapshot[]) => {
                const typedPrev: WorkspaceSnapshot[] = prev;
                for (let index = 0; index < typedPrev.length; index += 1) {
                  const item: WorkspaceSnapshot = typedPrev[index];
                  if (item.id === snapshotId) {
                    const next = [...typedPrev];
                    next[index] = {
                      ...item,
                      previewDataUrl: dataUrl,
                    };
                    return next;
                  }
                }
                return typedPrev;
              });
            })
            .catch((error: unknown) => {
              console.error('스냅샷 미리보기 생성 실패', error);
            });
        }, 0);
      }
      return snapshot;
    },
    [
      currentUser,
      notes,
      pan,
      snapshots.length,
      tables,
      workspaceCanvas,
      zoom,
      relations,
    ],
  );

  const restoreSnapshot = useCallback(
    (snapshotId: string) => {
      const snapshot = snapshots.find((item) => item.id === snapshotId);
      if (!snapshot) {
        return;
      }
      setTables(cloneTables(snapshot.tables));
      setNotes(cloneNotes(snapshot.notes));
      setRelations(snapshot.relations.map((relation) => ({ ...relation })));
      setPan({ ...snapshot.pan });
      setZoom(snapshot.zoom);
    },
    [snapshots],
  );

  const deleteSnapshot = useCallback((snapshotId: string) => {
    setSnapshots((prev) =>
      prev.filter((snapshot) => snapshot.id !== snapshotId),
    );
  }, []);

  const registerWorkspaceCanvas = useCallback(
    (element: HTMLDivElement | null) => {
      setWorkspaceCanvas(element);
    },
    [],
  );

  const lockTable = useCallback(
    (tableId: string): boolean => {
      const table = tables.find((t) => t.id === tableId);
      if (!table || !table.key) {
        return false;
      }

      // 이미 다른 사람이 락을 보유하고 있으면 실패
      if (table.isLocked) {
        console.warn(`테이블이 이미 잠겨있습니다: ${table.name}`);
        return false;
      }

      // 내가 락을 건 테이블 목록에 추가
      setMyLockedTables((prev) => new Set(prev).add(table.key!));

      return true;
    },
    [tables],
  );

  const unlockTable = useCallback(
    (tableId: string) => {
      const table = tables.find((t) => t.id === tableId);
      if (table?.key) {
        // 내가 락을 건 테이블 목록에서 제거
        setMyLockedTables((prev) => {
          const next = new Set(prev);
          next.delete(table.key!);
          return next;
        });
      }

      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                isLocked: false,
                lockedBy: undefined,
              }
            : table,
        ),
      );
    },
    [tables],
  );

  const setTableLockState = useCallback(
    (
      tableId: string,
      isLocked: boolean,
      lockedBy?: { userEmail: string; userName: string },
    ) => {
      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? {
                ...table,
                isLocked,
                lockedBy,
              }
            : table,
        ),
      );
    },
    [],
  );

  // 하트비트 타이머: 10초마다 락을 유지하기 위한 신호 전송
  useEffect(() => {
    if (myLockedTables.size === 0 || !currentUser?.userKey) {
      return;
    }

    const userEmail = currentUser.userKey;

    const sendHeartbeat = async () => {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

      for (const tableKey of myLockedTables) {
        try {
          await fetch(
            `${API_BASE_URL}/api/v1/heartbeat/${tableKey}?email=${encodeURIComponent(
              userEmail,
            )}`,
            {
              method: 'POST',
              credentials: 'include',
            },
          );
          console.log(`💓 Heartbeat sent for table ${tableKey}`);
        } catch (error) {
          console.error(`❌ Heartbeat failed for table ${tableKey}:`, error);
        }
      }
    };

    // 즉시 한 번 전송
    sendHeartbeat();

    // 10초마다 전송
    const intervalId = setInterval(sendHeartbeat, 10000);

    return () => {
      clearInterval(intervalId);
    };
  }, [myLockedTables, currentUser?.email]);

  const value = useMemo(
    () => ({
      projectKey,
      activeTool,
      setActiveTool,
      tables,
      zoom,
      setZoom,
      pan,
      setPan,
      replaceTables,
      createTable,
      addTableFromWebSocket,
      updateTableFromWebSocket,
      removeTableFromWebSocket,
      addColumnFromWebSocket,
      updateColumnFromWebSocket,
      updateColumnByKeyFromWebSocket,
      removeColumnFromWebSocket,
      duplicateTable,
      updateTableName,
      updateTableIdentifier,
      updateTableColor,
      addKeyColumn,
      addColumn,
      updateTableColumn,
      reorderTableColumn,
      deleteTableColumn,
      updateTablePosition,
      deleteTable,
      notes,
      createNote,
      updateNote,
      deleteNote,
      relations,
      createRelation,
      deleteRelation,
      snapshots,
      createSnapshot,
      restoreSnapshot,
      deleteSnapshot,
      registerWorkspaceCanvas,
      lockTable,
      unlockTable,
      setTableLockState,
    }),
    [
      projectKey,
      activeTool,
      setActiveTool,
      tables,
      zoom,
      setZoom,
      pan,
      setPan,
      replaceTables,
      createTable,
      addTableFromWebSocket,
      updateTableFromWebSocket,
      removeTableFromWebSocket,
      addColumnFromWebSocket,
      updateColumnFromWebSocket,
      updateColumnByKeyFromWebSocket,
      removeColumnFromWebSocket,
      duplicateTable,
      updateTableName,
      updateTableIdentifier,
      updateTableColor,
      addKeyColumn,
      addColumn,
      updateTableColumn,
      reorderTableColumn,
      deleteTableColumn,
      updateTablePosition,
      deleteTable,
      notes,
      createNote,
      updateNote,
      deleteNote,
      relations,
      createRelation,
      deleteRelation,
      snapshots,
      createSnapshot,
      restoreSnapshot,
      deleteSnapshot,
      registerWorkspaceCanvas,
      lockTable,
      unlockTable,
      setTableLockState,
    ],
  );

  return (
    <>
      {/* 스피너 */}
      {isAiAssistLoading ? (
        <div className="w-full h-dvh flex flex-col justify-center items-center">
          {/* 스피너 */}
          <div role="status">
            <svg
              aria-hidden="true"
              className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="#CFCFCF"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="#1E50AF"
              />
            </svg>
          </div>
          <div className="font-pretendard text-lg">
            AI의 초안이 도착할 때까지 기다리는 중...
          </div>
        </div>
      ) : (
        <WorkspaceContext.Provider value={value}>
          {children}
        </WorkspaceContext.Provider>
      )}
    </>
  );
};

export const useWorkspace = (): WorkspaceContextValue => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
