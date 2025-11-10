import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import MiniMap from './rightsidebar/MiniMap';
import { useWorkspace } from './WorkSpace';

const WorkspaceCanvas: React.FC = () => {
  const {
    activeTool,
    setActiveTool,
    tables,
    createTable,
    updateTableName,
    updateTableIdentifier,
  } = useWorkspace();
  const [tableName, setTableName] = useState('');
  const [isInputVisible, setIsInputVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const editingInputRef = useRef<HTMLInputElement | null>(null);
  const [editingIdentifierTableId, setEditingIdentifierTableId] = useState<
    string | null
  >(null);
  const [editingIdentifier, setEditingIdentifier] = useState('');
  const editingIdentifierInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeTool === 'add-table') {
      setIsInputVisible(true);
    } else {
      setIsInputVisible(false);
      setTableName('');
    }
  }, [activeTool]);

  useEffect(() => {
    if (!isInputVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isInputVisible]);

  useEffect(() => {
    if (!editingTableId) {
      return;
    }

    const timer = window.setTimeout(() => {
      editingInputRef.current?.focus();
      editingInputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [editingTableId]);

  useEffect(() => {
    if (!editingIdentifierTableId) {
      return;
    }

    const timer = window.setTimeout(() => {
      editingIdentifierInputRef.current?.focus();
      editingIdentifierInputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [editingIdentifierTableId]);

  const closeInput = useCallback(() => {
    setIsInputVisible(false);
    setTableName('');
    setActiveTool('cursor');
  }, [setActiveTool]);

  const stopEditing = useCallback(() => {
    setEditingTableId(null);
    setEditingName('');
  }, []);

  const stopEditingIdentifier = useCallback(() => {
    setEditingIdentifierTableId(null);
    setEditingIdentifier('');
  }, []);

  const handleEditConfirm = useCallback(() => {
    if (!editingTableId) {
      return;
    }

    const trimmed = editingName.trim();

    if (!trimmed) {
      stopEditing();
      return;
    }

    updateTableName(editingTableId, trimmed);
    stopEditing();
  }, [editingName, editingTableId, stopEditing, updateTableName]);

  const handleIdentifierConfirm = useCallback(() => {
    if (!editingIdentifierTableId) {
      return;
    }

    updateTableIdentifier(editingIdentifierTableId, editingIdentifier);
    stopEditingIdentifier();
  }, [
    editingIdentifier,
    editingIdentifierTableId,
    stopEditingIdentifier,
    updateTableIdentifier,
  ]);

  const handleEditKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleEditConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        stopEditing();
      }
    },
    [handleEditConfirm, stopEditing],
  );

  const handleIdentifierKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleIdentifierConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        stopEditingIdentifier();
      }
    },
    [handleIdentifierConfirm, stopEditingIdentifier],
  );

  const handleConfirm = useCallback(() => {
    if (!tableName.trim()) {
      return;
    }
    createTable(tableName);
    closeInput();
  }, [closeInput, createTable, tableName]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleConfirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeInput();
      }
    },
    [closeInput, handleConfirm],
  );

  const cursorClass = useMemo(() => {
    switch (activeTool) {
      case 'cursor':
        return 'cursor-default';
      case 'hand':
        return 'cursor-grab';
      case 'multi-select':
        return 'cursor-crosshair';
      case 'add-table':
        return 'cursor-copy';
      case 'memo':
        return 'cursor-text';
      default:
        return 'cursor-default';
    }
  }, [activeTool]);

  return (
    <div
      className={`relative flex-1 bg-my-white overflow-hidden ${cursorClass}`}
    >
      {isInputVisible && (
        <div className="absolute top-16 left-16 z-30 w-64 rounded-lg border border-my-border bg-my-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-my-black">
              새 테이블 추가
            </span>
            <button
              type="button"
              onClick={closeInput}
              className="text-xs text-my-gray-500 hover:text-my-black"
            >
              ESC
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="workspace-table-name-input"
              className="text-xs text-my-gray-400"
            >
              테이블 이름
            </label>
            <input
              id="workspace-table-name-input"
              ref={inputRef}
              value={tableName}
              onChange={(event) => setTableName(event.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full rounded border border-my-border px-2 py-1 text-sm text-my-black outline-none focus:border-blue focus:ring-1 focus:ring-blue"
              placeholder="예: Users"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeInput}
                className="rounded border border-my-border px-3 py-1 text-xs text-my-gray-500 hover:bg-gray-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!tableName.trim()}
                className="rounded bg-blue px-3 py-1 text-xs font-semibold text-my-white transition-colors disabled:opacity-40"
              >
                추가
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative h-full w-full">
        {tables.map((table) => (
          <div
            key={table.id}
            className="absolute w-[420px] overflow-hidden rounded-lg border border-[#2f4c92] bg-[#f8fbff] shadow-lg"
            style={{ top: table.y, left: table.x }}
          >
            <div className="flex items-center justify-between border-b border-[#2f4c92] bg-[#dbe5ff] px-4 py-2">
              {editingTableId === table.id ? (
                <input
                  ref={editingInputRef}
                  value={editingName}
                  onChange={(event) => setEditingName(event.target.value)}
                  onBlur={handleEditConfirm}
                  onKeyDown={handleEditKeyDown}
                  className="w-full max-w-[200px] rounded border border-[#2f4c92] bg-white px-2 py-1 text-base font-semibold text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
                />
              ) : (
                <button
                  type="button"
                  onDoubleClick={() => {
                    stopEditingIdentifier();
                    setEditingTableId(table.id);
                    setEditingName(table.name);
                  }}
                  className="text-left text-base font-semibold text-[#1c2a4a] focus:outline-none"
                >
                  {table.name}
                </button>
              )}
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[#1c2a4a]">
                {editingIdentifierTableId === table.id ? (
                  <input
                    ref={editingIdentifierInputRef}
                    value={editingIdentifier}
                    onChange={(event) =>
                      setEditingIdentifier(event.target.value)
                    }
                    onBlur={handleIdentifierConfirm}
                    onKeyDown={handleIdentifierKeyDown}
                    className="w-full max-w-[140px] rounded border border-[#2f4c92] bg-white px-2 py-1 text-xs font-semibold uppercase tracking-wide text-[#1c2a4a] outline-none focus:border-blue focus:ring-1 focus:ring-blue"
                  />
                ) : (
                  <button
                    type="button"
                    onDoubleClick={() => {
                      stopEditing();
                      setEditingIdentifierTableId(table.id);
                      setEditingIdentifier(table.identifier);
                    }}
                    className="text-left font-semibold text-[#1c2a4a] focus:outline-none uppercase tracking-wide"
                  >
                    {table.identifier}
                  </button>
                )}
              </div>
            </div>
            <div className="h-0 bg-white" />
          </div>
        ))}
      </div>

      <MiniMap />
    </div>
  );
};

export default WorkspaceCanvas;
