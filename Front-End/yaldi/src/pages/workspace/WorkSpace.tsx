/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';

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

export type WorkspaceTable = {
  id: string;
  name: string;
  identifier: string;
  x: number;
  y: number;
  color: WorkspaceTableColor;
  columns: WorkspaceTableColumn[];
};

interface WorkspaceContextValue {
  activeTool: SidebarTool;
  setActiveTool: (tool: SidebarTool) => void;
  tables: WorkspaceTable[];
  zoom: number;
  setZoom: Dispatch<SetStateAction<number>>;
  pan: { x: number; y: number };
  setPan: Dispatch<SetStateAction<{ x: number; y: number }>>;
  replaceTables: (tables: WorkspaceTable[]) => void;
  createTable: (name: string) => void;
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
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

const DEFAULT_IDENTIFIER = 'Untitled';

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTool, setActiveToolState] = useState<SidebarTool>('cursor');
  const [tables, setTables] = useState<WorkspaceTable[]>([]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const setActiveTool = useCallback((tool: SidebarTool) => {
    setActiveToolState(tool);
  }, []);

  const replaceTables = useCallback((nextTables: WorkspaceTable[]) => {
    setTables(nextTables);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, []);

  const createTable = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    setTables((prev) => [
      ...prev,
      {
        id: `table-${Date.now()}`,
        name: trimmed,
        identifier: DEFAULT_IDENTIFIER,
        x: 200 + prev.length * 32,
        y: 140 + prev.length * 32,
        color: 'blue',
        columns: [],
      },
    ]);
  }, []);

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

  const addKeyColumn = useCallback((tableId: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              columns: [
                ...table.columns,
                {
                  id: `column-${Date.now()}`,
                  isKey: true,
                  logicalName: 'Logical Name(key)',
                  physicalName: 'Physical Name(key)',
                  domain: 'Domain',
                  dataType: 'Type',
                  allowNull: 'Allow null',
                  defaultValue: 'Default value',
                  comment: 'Comment',
                },
              ],
            }
          : table,
      ),
    );
  }, []);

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

  const addColumn = useCallback((tableId: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              columns: [
                ...table.columns,
                {
                  id: `column-${Date.now() + Math.random()}`,
                  isKey: false,
                  logicalName: 'Logical Name',
                  physicalName: 'Physical Name',
                  domain: 'Domain',
                  dataType: 'Type',
                  allowNull: 'Allow null',
                  defaultValue: 'Default value',
                  comment: 'Comment',
                },
              ],
            }
          : table,
      ),
    );
  }, []);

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

  const deleteTableColumn = useCallback((tableId: string, columnId: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              columns: table.columns.filter((column) => column.id !== columnId),
            }
          : table,
      ),
    );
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

  const deleteTable = useCallback((tableId: string) => {
    setTables((prev) => prev.filter((table) => table.id !== tableId));
  }, []);

  const value = useMemo(
    () => ({
      activeTool,
      setActiveTool,
      tables,
      zoom,
      setZoom,
      pan,
      setPan,
      replaceTables,
      createTable,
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
    }),
    [
      activeTool,
      setActiveTool,
      tables,
      zoom,
      setZoom,
      pan,
      setPan,
      replaceTables,
      createTable,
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
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = (): WorkspaceContextValue => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
