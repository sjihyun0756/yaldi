import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { WorkspaceTable } from '../WorkSpace';
import PkIcon from '../../../assets/icons/pk_icon.svg?react';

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
  onUpdateName: (tableId: string, name: string) => void;
  onUpdateIdentifier: (tableId: string, identifier: string) => void;
  onUpdateColumn: (
    tableId: string,
    columnId: string,
    updates: Partial<WorkspaceTable['columns'][number]>,
  ) => void;
  onDragStart?: (
    event: React.MouseEvent<HTMLDivElement>,
    table: WorkspaceTable,
    bounds: DOMRect | null,
  ) => void;
};

const TableCard: React.FC<TableCardProps> = ({
  table,
  isSelected,
  onSelect,
  actions,
  onUpdateName,
  onUpdateIdentifier,
  onUpdateColumn,
  onDragStart,
}) => {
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

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const identifierInputRef = useRef<HTMLInputElement | null>(null);
  const cellInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameValue(table.name);
  }, [table.name]);

  useEffect(() => {
    setIdentifierValue(table.identifier);
  }, [table.identifier]);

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

  const actionButtons = useMemo(
    () =>
      actions.map(({ key, Icon, bgClass, label, onClick }) => (
        <button
          key={key}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            if (onClick) {
              onClick(table.id);
            }
          }}
          className={`flex h-8 w-8 items-center justify-center rounded-md shadow ${bgClass}`}
          aria-label={label}
        >
          <Icon className="h-[20px] w-[20px]" />
        </button>
      )),
    [actions, table.id],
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
      setEditingCell({ columnId, field });
      const column = table.columns.find((item) => item.id === columnId);
      setCellValue(column ? (column[field] as string) : '');
    },
    [table.columns],
  );

  const stopEditCell = useCallback(() => {
    setEditingCell(null);
    setCellValue('');
  }, []);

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

  return (
    <div
      ref={cardRef}
      onClick={handleSelect}
      className={`absolute min-w-fit overflow-visible rounded-lg bg-white transition-all ${outerBorderClass}`}
      style={{ top: table.y, left: table.x }}
    >
      {isSelected && actions.length > 0 && (
        <div className="absolute -top-10 left-2 z-40 flex gap-1">
          {actionButtons}
        </div>
      )}
      <div
        className={`flex items-center justify-between rounded-t-lg bg-[#dbe5ff] px-5 py-3 ${headerBorderClass}`}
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
              setIsEditingIdentifier(false);
              setIsEditingName(true);
            }}
            className="text-left text-base font-semibold text-[#1c2a4a] focus:outline-none"
          >
            {table.name}
          </button>
        )}
        <div className="flex items-center gap-2 text-sm tracking-wide text-[#1c2a4a]">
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
                setIsEditingName(false);
                setIsEditingIdentifier(true);
              }}
              className="text-left font-semibold tracking-wide text-[#1c2a4a] focus:outline-none"
            >
              {table.identifier}
            </button>
          )}
        </div>
      </div>
      <div className="rounded-b-lg bg-white">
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
          <tbody>
            {table.columns.map((column) => (
              <tr key={column.id} className="bg-white">
                <td className={`${cellBorderClass} px-1 py-2 text-center`}>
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
                  <td key={field} className={`${cellBorderClass} px-3 py-2`}>
                    {editingCell &&
                    editingCell.columnId === column.id &&
                    editingCell.field === field ? (
                      <input
                        ref={cellInputRef}
                        value={cellValue}
                        onChange={(event) => setCellValue(event.target.value)}
                        onBlur={handleCellConfirm}
                        onKeyDown={handleCellKeyDown}
                        className="w-full rounded border border-[#A5B5E0] bg-white px-2 py-1 text-xs text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
                      />
                    ) : (
                      <button
                        type="button"
                        onDoubleClick={() => beginEditCell(column.id, field)}
                        className="w-full text-left text-xs text-[#1c2a4a]"
                      >
                        {column[field]}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export type { TableActionButton };
export default TableCard;
