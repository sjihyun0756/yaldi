import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { WorkspaceTable } from '../WorkSpace';
import { theme } from '../../../styles/theme';
import PkIcon from '../../../assets/icons/pk_icon.svg?react';
import MoveColumnIcon from '../../../assets/icons/move_column_icon.svg?react';
import DeleteIcon from '../../../assets/icons/delete_icon.svg?react';
import { useDtoSelectionStore } from '../../../stores/dtoSelectionStore';
import { useEntitySelectionStore } from '../../../stores/entitySelectionStore';

type TableActionButton = {
  key: string;
  label: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  bgClass: string;
  onClick?: (tableId: string) => void;
};

type TableCardProps = {
  table: WorkspaceTable;
  isSelected: boolean;
  onSelect: (tableId: string) => void;
  actions: TableActionButton[];
  isEditingDisabled?: boolean;
  onUpdateName: (tableId: string, name: string) => void;
  onUpdateIdentifier: (tableId: string, identifier: string) => void;
  onUpdateColumn: (
    tableId: string,
    columnId: string,
    updates: Partial<WorkspaceTable['columns'][number]>,
  ) => void;
  onReorderColumn: (
    tableId: string,
    columnId: string,
    targetIndex: number,
  ) => void;
  onDeleteColumn: (tableId: string, columnId: string) => void;
  onUpdateColor: (tableId: string, color: WorkspaceTable['color']) => void;
  onDragStart?: (
    event: React.MouseEvent<HTMLDivElement>,
    table: WorkspaceTable,
    bounds: DOMRect | null,
  ) => void;
};

const TABLE_COLOR_OPTIONS = [
  { key: 'myBlue', value: theme.myBlue as WorkspaceTable['color'] },
  { key: 'user2', value: theme.user2 as WorkspaceTable['color'] },
  { key: 'user3', value: theme.user3 as WorkspaceTable['color'] },
  { key: 'user4', value: theme.user4 as WorkspaceTable['color'] },
  { key: 'user5', value: theme.user5 as WorkspaceTable['color'] },
  { key: 'user6', value: theme.user6 as WorkspaceTable['color'] },
  { key: 'user7', value: theme.user7 as WorkspaceTable['color'] },
  { key: 'user8', value: theme.user8 as WorkspaceTable['color'] },
] as const;

const TableCard: React.FC<TableCardProps> = ({
  table,
  isSelected,
  onSelect,
  actions,
  isEditingDisabled = false,
  onUpdateName,
  onUpdateIdentifier,
  onUpdateColumn,
  onReorderColumn,
  onDeleteColumn,
  onUpdateColor,
  onDragStart,
}) => {
  const isDtoSelecting = useDtoSelectionStore((state) => state.isSelecting);
  const selectedDtoColumns = useDtoSelectionStore(
    (state) => state.selectedColumns,
  );
  const setColumnSelection = useDtoSelectionStore(
    (state) => state.setColumnSelection,
  );
  const isEntitySelecting = useEntitySelectionStore(
    (state) => state.isSelecting,
  );
  const selectedEntityTableId = useEntitySelectionStore(
    (state) => state.selectedTableId,
  );
  const setSelectedEntityTable = useEntitySelectionStore(
    (state) => state.setSelectedTable,
  );

  const [rowPositions, setRowPositions] = useState<
    Record<string, { top: number; height: number }>
  >({});

  useLayoutEffect(() => {
    if (!isDtoSelecting || !tbodyRef.current) {
      setRowPositions({});
      return;
    }

    const nextPositions: Record<string, { top: number; height: number }> = {};

    Object.entries(rowRefs.current).forEach(([columnId, node]) => {
      if (node) {
        nextPositions[columnId] = {
          top: node.offsetTop,
          height: node.offsetHeight,
        };
      }
    });

    setRowPositions(nextPositions);
  }, [isDtoSelecting, table.columns]);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(table.name);
  const [isEditingIdentifier, setIsEditingIdentifier] = useState(false);
  const [identifierValue, setIdentifierValue] = useState(table.identifier);
  const [editingCell, setEditingCell] = useState<{
    columnId: string;
    field:
      | 'logicalName'
      | 'physicalName'
      | 'domain'
      | 'dataType'
      | 'allowNull'
      | 'defaultValue'
      | 'comment';
  } | null>(null);
  const [cellValue, setCellValue] = useState('');
  const [focusedColumnId, setFocusedColumnId] = useState<string | null>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [draggingColumnId, setDraggingColumnId] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const identifierInputRef = useRef<HTMLInputElement | null>(null);
  const cellInputRef = useRef<HTMLInputElement | null>(null);
  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const columnsRef = useRef(table.columns);
  const lastTargetIndexRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setNameValue(table.name);
  }, [table.name]);

  useEffect(() => {
    setIdentifierValue(table.identifier);
  }, [table.identifier]);

  useEffect(() => {
    columnsRef.current = table.columns;
  }, [table.columns]);

  useEffect(() => {
    if (!isEditingName) {
      return;
    }

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isEditingName]);

  useEffect(() => {
    if (!isEditingIdentifier) {
      return;
    }

    const timer = window.setTimeout(() => {
      identifierInputRef.current?.focus();
      identifierInputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isEditingIdentifier]);

  useEffect(() => {
    if (!editingCell) {
      return;
    }

    const timer = window.setTimeout(() => {
      cellInputRef.current?.focus();
      cellInputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [editingCell]);

  useEffect(() => {
    if (!isSelected && isPaletteOpen) {
      setIsPaletteOpen(false);
    }
  }, [isPaletteOpen, isSelected]);

  useEffect(() => {
    if (!isPaletteOpen) {
      return;
    }

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        paletteRef.current &&
        !paletteRef.current.contains(event.target as Node)
      ) {
        setIsPaletteOpen(false);
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [isPaletteOpen]);

  useEffect(() => {
    if (!isSelected) {
      setFocusedColumnId(null);
      setDraggingColumnId(null);
    }
  }, [isSelected]);

  useEffect(() => {
    return () => {
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
      }
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, []);

  const handleSelect = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      event.stopPropagation();
      onSelect(table.id);
    },
    [onSelect, table.id],
  );

  const handleNameConfirm = useCallback(() => {
    const trimmed = nameValue.trim();

    if (!trimmed) {
      setIsEditingName(false);
      setNameValue(table.name);
      return;
    }

    onUpdateName(table.id, trimmed);
    setIsEditingName(false);
  }, [nameValue, onUpdateName, table.id, table.name]);

  const handleNameKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleNameConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setIsEditingName(false);
        setNameValue(table.name);
      }
    },
    [handleNameConfirm, table.name],
  );

  const handleIdentifierConfirm = useCallback(() => {
    const trimmed = identifierValue.trim();
    onUpdateIdentifier(table.id, trimmed);
    setIsEditingIdentifier(false);
  }, [identifierValue, onUpdateIdentifier, table.id]);

  const handleIdentifierKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleIdentifierConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        setIsEditingIdentifier(false);
        setIdentifierValue(table.identifier);
      }
    },
    [handleIdentifierConfirm, table.identifier],
  );

  const memoAction = useMemo(
    () => actions.find((action) => action.key === 'create-memo'),
    [actions],
  );

  const otherActions = useMemo(
    () => actions.filter((action) => action.key !== 'create-memo'),
    [actions],
  );

  const actionButtons = useMemo(
    () =>
      otherActions.map(({ key, Icon, bgClass, label, onClick }) => (
        <button
          key={key}
          type="button"
          disabled={isEditingDisabled}
          onClick={(event) => {
            event.stopPropagation();
            if (isEditingDisabled) {
              return;
            }
            if (key === 'change-color') {
              setIsPaletteOpen((prev) => !prev);
              return;
            }
            setIsPaletteOpen(false);
            if (onClick) {
              onClick(table.id);
            }
          }}
          className={`flex h-8 w-8 items-center justify-center rounded-md shadow ${bgClass} ${
            isEditingDisabled ? 'cursor-not-allowed' : ''
          }`}
          aria-label={label}
        >
          <Icon className="h-[20px] w-[20px]" />
        </button>
      )),
    [otherActions, isEditingDisabled, setIsPaletteOpen, table.id],
  );

  const beginEditCell = useCallback(
    (
      columnId: string,
      field:
        | 'logicalName'
        | 'physicalName'
        | 'domain'
        | 'dataType'
        | 'allowNull'
        | 'defaultValue'
        | 'comment',
    ) => {
      if (isEditingDisabled) {
        return;
      }
      setEditingCell({ columnId, field });
      setFocusedColumnId(columnId);
      const column = table.columns.find((item) => item.id === columnId);
      setCellValue(column ? (column[field] as string) : '');
    },
    [isEditingDisabled, table.columns],
  );

  const stopEditCell = useCallback(() => {
    setEditingCell(null);
    setCellValue('');
  }, []);

  useEffect(() => {
    if (!isEditingDisabled) {
      return;
    }
    setIsEditingName(false);
    setIsEditingIdentifier(false);
    stopEditCell();
    setIsPaletteOpen(false);
  }, [isEditingDisabled, stopEditCell]);

  const handleColumnDragStart = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, columnId: string) => {
      if (event.button !== 0) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
      }

      const initialColumns = columnsRef.current;
      const initialIndex = initialColumns.findIndex(
        (column) => column.id === columnId,
      );
      lastTargetIndexRef.current = initialIndex === -1 ? null : initialIndex;
      setFocusedColumnId(columnId);
      setDraggingColumnId(columnId);

      const handleMouseMove = (moveEvent: MouseEvent) => {
        moveEvent.preventDefault();

        const currentColumns = columnsRef.current;
        if (currentColumns.length <= 1) {
          return;
        }

        const otherColumns = currentColumns.filter(
          (column) => column.id !== columnId,
        );
        if (otherColumns.length === 0) {
          return;
        }

        let targetIndex = otherColumns.length;
        const pointerY = moveEvent.clientY;

        for (let index = 0; index < otherColumns.length; index += 1) {
          const targetColumn = otherColumns[index];
          const rowElement = rowRefs.current[targetColumn.id];
          if (!rowElement) {
            continue;
          }

          const rect = rowElement.getBoundingClientRect();
          if (pointerY < rect.top + rect.height / 2) {
            targetIndex = index;
            break;
          }
        }

        const currentIndex = currentColumns.findIndex(
          (column) => column.id === columnId,
        );
        if (currentIndex === -1) {
          return;
        }

        const workingColumns = [...currentColumns];
        const [movingColumn] = workingColumns.splice(currentIndex, 1);
        if (!movingColumn) {
          return;
        }

        const clampedTarget = Math.max(
          0,
          Math.min(targetIndex, workingColumns.length),
        );

        if (clampedTarget === currentIndex) {
          return;
        }

        if (lastTargetIndexRef.current === clampedTarget) {
          return;
        }

        workingColumns.splice(clampedTarget, 0, movingColumn);
        columnsRef.current = workingColumns;
        lastTargetIndexRef.current = clampedTarget;
        onReorderColumn(table.id, columnId, clampedTarget);
      };

      const handleMouseUp = (upEvent: MouseEvent) => {
        upEvent.preventDefault();
        finalize();
      };

      const finalize = () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        setDraggingColumnId(null);
        lastTargetIndexRef.current = null;
        dragCleanupRef.current = null;
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'grabbing';
      dragCleanupRef.current = finalize;
    },
    [onReorderColumn, table.id],
  );

  const handleCellConfirm = useCallback(() => {
    if (!editingCell) {
      return;
    }

    onUpdateColumn(table.id, editingCell.columnId, {
      [editingCell.field]: cellValue,
    });
    stopEditCell();
  }, [cellValue, editingCell, onUpdateColumn, stopEditCell, table.id]);

  const handleCellKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleCellConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        stopEditCell();
      }
    },
    [handleCellConfirm, stopEditCell],
  );

  const cardRef = useRef<HTMLDivElement | null>(null);

  const cellBorderClass = isSelected
    ? 'border border-[#1f3f9d]'
    : 'border-[0.5px] border-[#9fb4ec]';
  const outerBorderClass = isSelected
    ? 'border-2 border-[#1f3f9d]'
    : 'border-[0.5px] border-[#9fb4ec]';
  const headerBorderClass = isSelected
    ? 'border-b-[0.5px] border-[#1f3f9d]'
    : 'border-b-[0.5px] border-[#9fb4ec]';
  const lightBackgroundColors: WorkspaceTable['color'][] = [
    'user3',
    'user5',
    'user6',
    'user7',
  ];
  const isLightBackground = lightBackgroundColors.includes(table.color);
  const headerBgClass = `bg-${table.color}`;
  const headerTextClass = isLightBackground ? 'text-[#1c2a4a]' : 'text-white';
  const subTextClass = isLightBackground ? 'text-[#1c2a4a]' : 'text-white/80';

  return (
    <div
      ref={cardRef}
      data-table-id={table.id}
      onClick={handleSelect}
      className={`absolute min-w-fit overflow-visible rounded-lg bg-white transition-all ${outerBorderClass}`}
      style={{ top: table.y, left: table.x }}
    >
      {isEntitySelecting ? (
        <label
          className="absolute -left-6 top-4 z-30 flex h-5 w-5 -translate-x-full items-center justify-center"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue"
            checked={selectedEntityTableId === table.id}
            onChange={(event) =>
              setSelectedEntityTable(event.target.checked ? table.id : null)
            }
            onClick={(event) => event.stopPropagation()}
          />
        </label>
      ) : null}
      {isSelected && actions.length > 0 && (
        <div className="absolute -top-10 left-2 z-40">
          <div className="relative flex gap-1">
            {actionButtons}
            {isPaletteOpen ? (
              <div
                ref={paletteRef}
                className="absolute top-10 left-0 grid grid-cols-4 gap-2 rounded-lg border border-my-border bg-white p-2 shadow-lg"
                onClick={(event) => event.stopPropagation()}
              >
                {TABLE_COLOR_OPTIONS.map(({ key, value }) => {
                  const isActive = table.color === value;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={key}
                      aria-label={`${key} 색상 선택`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onUpdateColor(table.id, value);
                        setIsPaletteOpen(false);
                      }}
                      className={`h-8 w-8 rounded-md border-2 transition-transform duration-150 ${
                        isActive
                          ? 'scale-105 border-blue'
                          : 'border-transparent hover:scale-105'
                      } bg-${value}`}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}
      {isSelected && memoAction ? (
        <div className="absolute -top-10 right-2 z-40">
          <button
            type="button"
            disabled={isEditingDisabled}
            onClick={(event) => {
              event.stopPropagation();
              if (isEditingDisabled) {
                return;
              }
              memoAction.onClick?.(table.id);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-md shadow ${
              memoAction.bgClass
            } ${isEditingDisabled ? 'cursor-not-allowed' : ''}`}
            aria-label={memoAction.label}
            title={memoAction.label}
          >
            <memoAction.Icon className="h-[20px] w-[20px]" />
          </button>
        </div>
      ) : null}
      <div
        className={`flex items-center justify-between rounded-t-lg px-5 py-3 ${headerBorderClass} ${headerBgClass} ${headerTextClass}`}
        onMouseDown={(event) => {
          if (event.button !== 0) {
            return;
          }
          const target = event.target as HTMLElement;
          if (target.closest('button, input, textarea')) {
            return;
          }
          onDragStart?.(
            event,
            table,
            cardRef.current?.getBoundingClientRect() ?? null,
          );
        }}
      >
        {isEditingName ? (
          <input
            ref={nameInputRef}
            value={nameValue}
            onChange={(event) => setNameValue(event.target.value)}
            onBlur={handleNameConfirm}
            onKeyDown={handleNameKeyDown}
            className="w-full max-w-[200px] rounded border border-[#2f4c92] bg-white px-2 py-1 text-base font-semibold text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
          />
        ) : (
          <button
            type="button"
            onDoubleClick={() => {
              if (isEditingDisabled) {
                return;
              }
              setIsEditingIdentifier(false);
              setIsEditingName(true);
            }}
            className={`text-left text-base font-semibold focus:outline-none ${headerTextClass}`}
          >
            {table.name}
          </button>
        )}
        <div
          className={`flex items-center gap-2 text-sm tracking-wide ${subTextClass}`}
        >
          {isEditingIdentifier ? (
            <input
              ref={identifierInputRef}
              value={identifierValue}
              onChange={(event) => setIdentifierValue(event.target.value)}
              onBlur={handleIdentifierConfirm}
              onKeyDown={handleIdentifierKeyDown}
              className="w-full max-w-[140px] rounded border border-[#2f4c92] bg-white px-2 py-1 text-xs font-semibold tracking-wide text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
            />
          ) : (
            <button
              type="button"
              onDoubleClick={() => {
                if (isEditingDisabled) {
                  return;
                }
                setIsEditingName(false);
                setIsEditingIdentifier(true);
              }}
              className={`text-left font-semibold tracking-wide focus:outline-none ${subTextClass}`}
            >
              {table.identifier}
            </button>
          )}
        </div>
      </div>
      <div className="rounded-b-lg bg-white relative">
        <table className="table-fixed border-collapse text-xs text-[#1c2a4a]">
          <colgroup>
            <col style={{ width: '40px' }} />
            <col style={{ width: '160px' }} />
            <col style={{ width: '160px' }} />
            <col style={{ width: '160px' }} />
            <col style={{ width: '144px' }} />
            <col style={{ width: '112px' }} />
            <col style={{ width: '144px' }} />
            <col />
          </colgroup>
          <thead className="bg-[#eef3ff] text-[11px] font-semibold uppercase tracking-wide" />
          <tbody ref={tbodyRef}>
            {table.columns.map((column) => {
              const isRowFocused =
                !isDtoSelecting &&
                (focusedColumnId === column.id ||
                  editingCell?.columnId === column.id ||
                  draggingColumnId === column.id);
              const isDragging = draggingColumnId === column.id;
              return (
                <tr
                  key={column.id}
                  ref={(node) => {
                    if (node) {
                      rowRefs.current[column.id] = node;
                    } else {
                      delete rowRefs.current[column.id];
                    }
                  }}
                  onMouseDown={() => {
                    if (isDtoSelecting) {
                      return;
                    }
                    setFocusedColumnId(column.id);
                  }}
                  className={`transition-colors ${
                    isRowFocused ? 'bg-[#f0f6ff]' : 'bg-white'
                  } ${isDragging ? 'cursor-grabbing opacity-90' : ''}`}
                  style={
                    isRowFocused
                      ? {
                          outline: '2px solid #1f3f9d',
                          outlineOffset: '-2px',
                          borderRadius: '6px',
                        }
                      : undefined
                  }
                >
                  <td
                    className={`${cellBorderClass} relative px-1 py-2 text-center`}
                  >
                    {!isDtoSelecting && isRowFocused ? (
                      <button
                        type="button"
                        className="absolute left-[-32px] top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded bg-white shadow hover:bg-[#e0e9ff]"
                        aria-label="컬럼 순서 이동"
                        onMouseDown={(event) =>
                          handleColumnDragStart(event, column.id)
                        }
                      >
                        <MoveColumnIcon className="h-4 w-4 text-[#1f3f9d]" />
                      </button>
                    ) : null}
                    {column.isKey ? (
                      <PkIcon className="mx-auto h-5 w-5 text-[#d97706]" />
                    ) : null}
                  </td>
                  {(
                    [
                      'logicalName',
                      'physicalName',
                      'domain',
                      'dataType',
                      'allowNull',
                      'defaultValue',
                      'comment',
                    ] as const
                  ).map((field) => (
                    <td
                      key={field}
                      className={`${cellBorderClass} ${
                        field === 'comment' ? 'relative' : ''
                      } px-3 py-2`}
                    >
                      {!isDtoSelecting &&
                      editingCell &&
                      editingCell.columnId === column.id &&
                      editingCell.field === field ? (
                        <input
                          ref={cellInputRef}
                          value={cellValue}
                          onChange={(event) => setCellValue(event.target.value)}
                          onBlur={handleCellConfirm}
                          onKeyDown={handleCellKeyDown}
                          onFocus={() => setFocusedColumnId(column.id)}
                          className="w-full rounded border border-[#A5B5E0] bg-white px-2 py-1 text-xs text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
                        />
                      ) : (
                        <button
                          type="button"
                          onFocus={() => setFocusedColumnId(column.id)}
                          onClick={() => setFocusedColumnId(column.id)}
                          onDoubleClick={() => beginEditCell(column.id, field)}
                          disabled={isEditingDisabled}
                          className={`w-full text-left text-xs text-[#1c2a4a] ${
                            isEditingDisabled ? 'cursor-not-allowed' : ''
                          }`}
                        >
                          {column[field]}
                        </button>
                      )}
                      {field === 'comment' &&
                      isRowFocused &&
                      !isEditingDisabled ? (
                        <button
                          type="button"
                          className="absolute right-[-32px] top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded bg-white shadow hover:bg-[#ffe5e5]"
                          aria-label="컬럼 삭제"
                          onMouseDown={(event) => {
                            event.stopPropagation();
                            event.preventDefault();
                            onDeleteColumn(table.id, column.id);
                          }}
                        >
                          <DeleteIcon className="h-4 w-4 text-[#d92c2c]" />
                        </button>
                      ) : null}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {isDtoSelecting ? (
          <div className="pointer-events-none absolute left-[-40px] top-0 h-full w-8">
            {table.columns.map((column) => {
              const position = rowPositions[column.id];
              if (!position) {
                return null;
              }
              const checkboxTop = position.top + position.height / 2;
              return (
                <label
                  key={column.id}
                  className="pointer-events-auto absolute left-1/2 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  style={{ top: `${checkboxTop}px` }}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-blue"
                    checked={Boolean(
                      selectedDtoColumns[`${table.id}:${column.id}`],
                    )}
                    onChange={(event) =>
                      setColumnSelection(
                        table.id,
                        column.id,
                        event.target.checked,
                      )
                    }
                    onClick={(event) => event.stopPropagation()}
                  />
                </label>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export type { TableActionButton };
export default TableCard;
