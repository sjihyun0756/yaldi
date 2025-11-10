/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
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

export type WorkspaceTable = {
  id: string;
  name: string;
  identifier: string;
  x: number;
  y: number;
  columns: WorkspaceTableColumn[];
};

interface WorkspaceContextValue {
  activeTool: SidebarTool;
  setActiveTool: (tool: SidebarTool) => void;
  tables: WorkspaceTable[];
  createTable: (name: string) => void;
  updateTableName: (tableId: string, name: string) => void;
  updateTableIdentifier: (tableId: string, identifier: string) => void;
  addKeyColumn: (tableId: string) => void;
  addColumn: (tableId: string) => void;
  updateTableColumn: (
    tableId: string,
    columnId: string,
    updates: Partial<WorkspaceTableColumn>,
  ) => void;
  updateTablePosition: (
    tableId: string,
    position: { x: number; y: number },
  ) => void;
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

  const setActiveTool = useCallback((tool: SidebarTool) => {
    setActiveToolState(tool);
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
        columns: [],
      },
    ]);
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

  const value = useMemo(
    () => ({
      activeTool,
      setActiveTool,
      tables,
      createTable,
      updateTableName,
      updateTableIdentifier,
      addKeyColumn,
      addColumn,
      updateTableColumn,
      updateTablePosition,
    }),
    [
      activeTool,
      setActiveTool,
      tables,
      createTable,
      updateTableName,
      updateTableIdentifier,
      addKeyColumn,
      addColumn,
      updateTableColumn,
      updateTablePosition,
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
