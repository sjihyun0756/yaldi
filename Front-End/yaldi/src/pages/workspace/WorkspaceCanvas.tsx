import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AddKeyIcon from '../../assets/icons/add_key_icon.svg?react';
import PlusIcon from '../../assets/icons/plus_icon.svg?react';
import PalatteIcon from '../../assets/icons/palatte_icon.svg?react';
import DeleteIcon from '../../assets/icons/delete_icon.svg?react';
import CopyIcon from '../../assets/icons/copy_icon.svg?react';
import MiniMap from './rightsidebar/MiniMap';
import { useWorkspace } from './WorkSpace';
import TableCard, { type TableActionButton } from './components/TableCard';

const WorkspaceCanvas: React.FC = () => {
  const {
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
  } = useWorkspace();
  const [tableName, setTableName] = useState('');
  const [isInputVisible, setIsInputVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<{
    tableId: string;
    offsetX: number;
    offsetY: number;
    currentX: number;
    currentY: number;
  } | null>(null);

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

  const closeInput = useCallback(() => {
    setIsInputVisible(false);
    setTableName('');
    setActiveTool('cursor');
  }, [setActiveTool]);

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

  const tableActionButtons = useMemo<TableActionButton[]>(
    () => [
      {
        key: 'add-key',
        Icon: AddKeyIcon,
        bgClass: 'bg-key',
        label: '키 추가',
        onClick: addKeyColumn,
      },
      {
        key: 'add-column',
        Icon: PlusIcon,
        bgClass: 'bg-light-blue',
        label: '컬럼 추가',
        onClick: addColumn,
      },
      {
        key: 'change-color',
        Icon: PalatteIcon,
        bgClass: 'bg-custom',
        label: '색상 변경',
      },
      {
        key: 'delete',
        Icon: DeleteIcon,
        bgClass: 'bg-my-border',
        label: '테이블 삭제',
      },
      {
        key: 'duplicate',
        Icon: CopyIcon,
        bgClass: 'bg-my-border',
        label: '테이블 복제',
      },
    ],
    [addKeyColumn, addColumn],
  );

  useEffect(() => {
    if (!dragState) {
      return;
    }

    const previousUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const handleMouseMove = (event: MouseEvent) => {
      const canvasElement = canvasRef.current;
      if (!canvasElement) {
        return;
      }
      const canvasRect = canvasElement.getBoundingClientRect();

      const newX = event.clientX - canvasRect.left - dragState.offsetX;
      const newY = event.clientY - canvasRect.top - dragState.offsetY;

      // 드래그 중에는 로컬 state만 업데이트 (빠름!)
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentX: newX,
              currentY: newY,
            }
          : null,
      );
    };

    const handleMouseUp = () => {
      // 드래그 끝날 때만 Context 업데이트
      if (dragState) {
        updateTablePosition(dragState.tableId, {
          x: dragState.currentX,
          y: dragState.currentY,
        });
      }
      setDragState(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = previousUserSelect;
    };
  }, [dragState, updateTablePosition]);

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

      <div
        ref={canvasRef}
        className="relative h-full w-full"
        onClick={() => setSelectedTableId(null)}
      >
        {tables.map((table) => {
          // 드래그 중인 테이블은 임시 위치 사용
          const isDragging = dragState?.tableId === table.id;
          const displayTable = isDragging
            ? {
                ...table,
                x: dragState.currentX,
                y: dragState.currentY,
              }
            : table;

          return (
            <TableCard
              key={table.id}
              table={displayTable}
              actions={tableActionButtons}
              isSelected={selectedTableId === table.id}
              onSelect={(tableId) => setSelectedTableId(tableId)}
              onUpdateName={updateTableName}
              onUpdateIdentifier={updateTableIdentifier}
              onUpdateColumn={updateTableColumn}
              onDragStart={(event, currentTable, bounds) => {
                if (activeTool !== 'cursor') {
                  return;
                }

                // bounds가 없으면 드래그 시작하지 않음
                if (!bounds) {
                  return;
                }

                event.preventDefault();
                setDragState({
                  tableId: currentTable.id,
                  // 마우스 클릭 위치 - 테이블의 절대 위치 = 테이블 내부에서의 클릭 오프셋
                  offsetX: event.clientX - bounds.left,
                  offsetY: event.clientY - bounds.top,
                  currentX: currentTable.x,
                  currentY: currentTable.y,
                });
                setSelectedTableId(currentTable.id);
              }}
            />
          );
        })}
      </div>

      <MiniMap />
    </div>
  );
};

export default WorkspaceCanvas;
