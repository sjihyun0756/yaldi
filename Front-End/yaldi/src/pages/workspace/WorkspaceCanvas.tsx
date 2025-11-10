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
    zoom,
    setZoom,
    pan,
    setPan,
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
  } = useWorkspace();
  const CANVAS_SIZE = 5000;
  const MIN_ZOOM = 0.1;
  const MAX_ZOOM = 2;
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
  const [isCanvasPanning, setIsCanvasPanning] = useState(false);
  const panDragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const panMovedRef = useRef(false);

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

  const baseCursorClass = useMemo(() => {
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

  const canvasCursorClass = isCanvasPanning
    ? 'cursor-grabbing'
    : baseCursorClass;

  const handleDeleteTable = useCallback(
    (tableId: string) => {
      deleteTable(tableId);
      setSelectedTableId((prev) => (prev === tableId ? null : prev));
      setDragState((prev) => (prev?.tableId === tableId ? null : prev));
    },
    [deleteTable],
  );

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
        onClick: handleDeleteTable,
      },
      {
        key: 'duplicate',
        Icon: CopyIcon,
        bgClass: 'bg-my-border',
        label: '테이블 복제',
        onClick: duplicateTable,
      },
    ],
    [addKeyColumn, addColumn, duplicateTable, handleDeleteTable],
  );

  const clampZoom = useCallback(
    (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)),
    [],
  );

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      const canvasElement = canvasRef.current;
      if (!canvasElement) {
        return;
      }

      if (event.ctrlKey) {
        event.preventDefault();

        const canvasRect = canvasElement.getBoundingClientRect();
        const pointerX = event.clientX - canvasRect.left;
        const pointerY = event.clientY - canvasRect.top;
        const zoomMultiplier = event.deltaY < 0 ? 1.1 : 0.9;
        const nextZoom = clampZoom(zoom * zoomMultiplier);

        if (nextZoom === zoom) {
          return;
        }

        const worldX = (pointerX - pan.x) / zoom;
        const worldY = (pointerY - pan.y) / zoom;
        const nextPanX = pointerX - worldX * nextZoom;
        const nextPanY = pointerY - worldY * nextZoom;

        setPan({ x: nextPanX, y: nextPanY });
        setZoom(nextZoom);
        return;
      }

      if (event.shiftKey) {
        event.preventDefault();
        const delta = event.deltaY !== 0 ? event.deltaY : event.deltaX;
        if (delta === 0) {
          return;
        }
        setPan((prev) => ({
          x: prev.x - delta,
          y: prev.y,
        }));
      }
    },
    [clampZoom, pan.x, pan.y, setPan, setZoom, zoom],
  );

  const handleCanvasMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return;
      }
      if (activeTool !== 'hand' && activeTool !== 'cursor') {
        return;
      }
      const target = event.target as HTMLElement;
      if (target.closest('[data-table-id]')) {
        return;
      }

      event.preventDefault();
      panDragRef.current = {
        startClientX: event.clientX,
        startClientY: event.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
      };
      panMovedRef.current = false;
      setIsCanvasPanning(true);
    },
    [activeTool, pan.x, pan.y, setIsCanvasPanning],
  );

  useEffect(() => {
    if (!isCanvasPanning) {
      return;
    }

    const previousUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const handleMouseMove = (event: MouseEvent) => {
      if (!panDragRef.current) {
        return;
      }
      const deltaX = event.clientX - panDragRef.current.startClientX;
      const deltaY = event.clientY - panDragRef.current.startClientY;

      if (
        !panMovedRef.current &&
        (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2)
      ) {
        panMovedRef.current = true;
      }

      setPan({
        x: panDragRef.current.startPanX + deltaX,
        y: panDragRef.current.startPanY + deltaY,
      });
    };

    const handleMouseUp = () => {
      setIsCanvasPanning(false);
      panDragRef.current = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = previousUserSelect;
      panDragRef.current = null;
    };
  }, [isCanvasPanning, setIsCanvasPanning, setPan]);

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
      const pointerX = event.clientX - canvasRect.left;
      const pointerY = event.clientY - canvasRect.top;
      const worldX = (pointerX - pan.x) / zoom;
      const worldY = (pointerY - pan.y) / zoom;

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentX: worldX - prev.offsetX,
              currentY: worldY - prev.offsetY,
            }
          : null,
      );
    };

    const handleMouseUp = () => {
      setDragState((prev) => {
        if (prev) {
          updateTablePosition(prev.tableId, {
            x: prev.currentX,
            y: prev.currentY,
          });
        }
        return null;
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = previousUserSelect;
    };
  }, [dragState, pan.x, pan.y, updateTablePosition, zoom]);

  return (
    <div
      className={`relative flex-1 bg-my-white overflow-hidden ${canvasCursorClass}`}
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
        data-workspace-canvas="true"
        className="relative h-full w-full overflow-hidden"
        onClick={() => {
          if (panMovedRef.current) {
            panMovedRef.current = false;
            return;
          }
          setSelectedTableId(null);
        }}
        onWheel={handleWheel}
        onMouseDown={handleCanvasMouseDown}
      >
        <div
          className="absolute left-0 top-0 bg-my-white"
          style={{
            width: `${CANVAS_SIZE}px`,
            height: `${CANVAS_SIZE}px`,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            willChange: 'transform',
          }}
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
                isEditingDisabled={activeTool === 'hand'}
                onSelect={(tableId) => setSelectedTableId(tableId)}
                onUpdateName={updateTableName}
                onUpdateIdentifier={updateTableIdentifier}
                onUpdateColumn={updateTableColumn}
                onReorderColumn={reorderTableColumn}
                onDeleteColumn={deleteTableColumn}
                onUpdateColor={updateTableColor}
                onDragStart={(event, currentTable, _bounds) => {
                  void _bounds;
                  if (
                    activeTool !== 'multi-select' &&
                    activeTool !== 'cursor' &&
                    activeTool !== 'hand'
                  ) {
                    return;
                  }

                  const canvasElement = canvasRef.current;
                  if (!canvasElement) {
                    return;
                  }

                  const canvasRect = canvasElement.getBoundingClientRect();
                  const pointerX = event.clientX - canvasRect.left;
                  const pointerY = event.clientY - canvasRect.top;
                  const worldX = (pointerX - pan.x) / zoom;
                  const worldY = (pointerY - pan.y) / zoom;

                  event.preventDefault();
                  setDragState({
                    tableId: currentTable.id,
                    offsetX: worldX - currentTable.x,
                    offsetY: worldY - currentTable.y,
                    currentX: currentTable.x,
                    currentY: currentTable.y,
                  });
                  setSelectedTableId(currentTable.id);
                }}
              />
            );
          })}
        </div>
      </div>

      <MiniMap />
    </div>
  );
};

export default WorkspaceCanvas;
