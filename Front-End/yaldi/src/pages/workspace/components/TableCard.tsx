import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import type { WorkspaceTable } from '../WorkSpace';
import PkIcon from '../../../assets/icons/pk_icon.svg?react';
import MoveColumnIcon from '../../../assets/icons/move_column_icon.svg?react';
import DeleteIcon from '../../../assets/icons/delete_icon.svg?react';
import CircleCheckIcon from '../../../assets/icons/circle-check-icon.svg?react';
import CloseIcon from '../../../assets/icons/close_icon.svg?react';
import SendIcon from '../../../assets/icons/send-icon.svg?react';
import UnsendIcon from '../../../assets/icons/unsend-icon.svg?react';
import MoreIcon from '../../../assets/icons/more_icon.svg?react';
import { useDtoSelectionStore } from '../../../stores/dtoSelectionStore';
import { useEntitySelectionStore } from '../../../stores/entitySelectionStore';
import { TABLE_COLOR_OPTIONS } from '../constants/colorOptions';

type TableActionButton = {
  key: string;
  label: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  bgClass: string;
  onClick?: (tableId: string) => void;
};

type TableReply = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  avatarInitial?: string;
};

type TableComment = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  avatarInitial?: string;
  replies?: TableReply[];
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
  comments?: TableComment[];
  isCommentOpen?: boolean;
  onToggleComments?: (tableId: string) => void;
  onCloseComments?: () => void;
  onSubmitComment?: (tableId: string, content: string) => void;
  onUpdateComment?: (
    tableId: string,
    commentId: string,
    content: string,
  ) => void;
  onDeleteComment?: (tableId: string, commentId: string) => void;
  onSubmitReply?: (tableId: string, commentId: string, content: string) => void;
  onUpdateReply?: (
    tableId: string,
    commentId: string,
    replyId: string,
    content: string,
  ) => void;
  onDeleteReply?: (tableId: string, commentId: string, replyId: string) => void;
  isCommentResolved?: boolean;
  onToggleCommentResolved?: (tableId: string) => void;
};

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
  comments = [],
  isCommentOpen = false,
  onToggleComments,
  onCloseComments,
  onSubmitComment,
  onUpdateComment,
  onDeleteComment,
  onSubmitReply,
  onUpdateReply,
  onDeleteReply,
  isCommentResolved = false,
  onToggleCommentResolved,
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
  const [commentValue, setCommentValue] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentValue, setEditingCommentValue] = useState('');
  const [activeCommentMenuId, setActiveCommentMenuId] = useState<string | null>(
    null,
  );
  const [commentMenuPosition, setCommentMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [expandedReplyCommentId, setExpandedReplyCommentId] = useState<
    string | null
  >(null);
  const [replyValues, setReplyValues] = useState<Record<string, string>>({});
  const [editingReplyTarget, setEditingReplyTarget] = useState<{
    commentId: string;
    replyId: string;
  } | null>(null);
  const [editingReplyValue, setEditingReplyValue] = useState('');

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const identifierInputRef = useRef<HTMLInputElement | null>(null);
  const cellInputRef = useRef<HTMLInputElement | null>(null);
  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const columnsRef = useRef(table.columns);
  const lastTargetIndexRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);
  const commentPanelRef = useRef<HTMLDivElement | null>(null);
  const memoButtonRef = useRef<HTMLButtonElement | null>(null);
  const commentMenuButtonRefs = useRef<
    Record<string, HTMLButtonElement | null>
  >({});
  const commentMenuPortalRef = useRef<HTMLDivElement | null>(null);
  const commentListRef = useRef<HTMLDivElement | null>(null);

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
      setCommentValue('');
      setEditingCommentId(null);
      setEditingCommentValue('');
      setActiveCommentMenuId(null);
      if (isCommentOpen) {
        onCloseComments?.();
      }
    }
  }, [isCommentOpen, isSelected, onCloseComments]);

  useEffect(() => {
    return () => {
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
      }
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, []);

  useEffect(() => {
    if (!isCommentOpen) {
      return;
    }

    const handleDocumentMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (commentPanelRef.current && commentPanelRef.current.contains(target)) {
        return;
      }
      if (memoButtonRef.current && memoButtonRef.current.contains(target)) {
        return;
      }
      onCloseComments?.();
    };

    document.addEventListener('mousedown', handleDocumentMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
    };
  }, [isCommentOpen, onCloseComments]);

  const closeCommentMenu = useCallback(() => {
    setActiveCommentMenuId(null);
    setCommentMenuPosition(null);
  }, []);

  useEffect(() => {
    if (!isCommentOpen) {
      setEditingCommentId(null);
      setEditingCommentValue('');
      closeCommentMenu();
      setExpandedReplyCommentId(null);
      setReplyValues({});
      setEditingReplyTarget(null);
      setEditingReplyValue('');
    }
  }, [closeCommentMenu, isCommentOpen]);

  useEffect(() => {
    if (!activeCommentMenuId) {
      return;
    }
    const commentListElement = commentListRef.current;
    if (!commentListElement) {
      return;
    }

    const handleScroll = () => {
      closeCommentMenu();
    };

    commentListElement.addEventListener('scroll', handleScroll);
    return () => {
      commentListElement.removeEventListener('scroll', handleScroll);
    };
  }, [activeCommentMenuId, closeCommentMenu]);

  useEffect(() => {
    if (!activeCommentMenuId) {
      return;
    }

    const handleDocumentMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const menuElement = commentMenuPortalRef.current;
      const buttonElement = commentMenuButtonRefs.current[activeCommentMenuId];
      if (
        (menuElement && menuElement.contains(target)) ||
        (buttonElement && buttonElement.contains(target))
      ) {
        return;
      }
      closeCommentMenu();
    };

    const handleWindowResize = () => {
      closeCommentMenu();
    };

    document.addEventListener('mousedown', handleDocumentMouseDown);
    window.addEventListener('resize', handleWindowResize);
    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [activeCommentMenuId, closeCommentMenu]);

  useEffect(() => {
    if (!isCommentOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseComments?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCommentOpen, onCloseComments]);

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

  const handleCommentSubmit = useCallback(() => {
    const trimmed = commentValue.trim();
    if (!trimmed) {
      return;
    }
    onSubmitComment?.(table.id, trimmed);
    setCommentValue('');
  }, [commentValue, onSubmitComment, table.id]);

  const handleCommentEditStart = useCallback(
    (comment: TableComment) => {
      if (isEditingDisabled) {
        return;
      }
      setEditingCommentId(comment.id);
      setEditingCommentValue(comment.content);
      closeCommentMenu();
    },
    [closeCommentMenu, isEditingDisabled],
  );

  const handleCommentEditCancel = useCallback(() => {
    setEditingCommentId(null);
    setEditingCommentValue('');
  }, []);

  const handleCommentEditSave = useCallback(() => {
    if (!editingCommentId) {
      return;
    }
    const trimmed = editingCommentValue.trim();
    if (!trimmed) {
      return;
    }
    onUpdateComment?.(table.id, editingCommentId, trimmed);
    setEditingCommentId(null);
    setEditingCommentValue('');
  }, [editingCommentId, editingCommentValue, onUpdateComment, table.id]);

  const handleCommentDelete = useCallback(
    (commentId: string) => {
      if (isEditingDisabled) {
        return;
      }
      closeCommentMenu();
      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditingCommentValue('');
      }
      onDeleteComment?.(table.id, commentId);
      setExpandedReplyCommentId((prev) => (prev === commentId ? null : prev));
      setReplyValues((prev) => {
        if (!(commentId in prev)) {
          return prev;
        }
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
      if (editingReplyTarget?.commentId === commentId) {
        setEditingReplyTarget(null);
        setEditingReplyValue('');
      }
    },
    [
      closeCommentMenu,
      editingCommentId,
      editingReplyTarget?.commentId,
      isEditingDisabled,
      onDeleteComment,
      table.id,
    ],
  );

  const isCommentReady = commentValue.trim().length > 0;

  const activeComment = useMemo(
    () =>
      comments.find((comment) => comment.id === activeCommentMenuId) ?? null,
    [activeCommentMenuId, comments],
  );

  const handleToggleReplySection = useCallback(
    (commentId: string) => {
      setExpandedReplyCommentId((prev) => {
        const isClosing = prev === commentId;
        if (isClosing) {
          if (editingReplyTarget?.commentId === commentId) {
            setEditingReplyTarget(null);
            setEditingReplyValue('');
          }
          return null;
        }
        return commentId;
      });
      setReplyValues((prev) => ({
        ...prev,
        [commentId]: prev[commentId] ?? '',
      }));
    },
    [editingReplyTarget?.commentId],
  );

  const handleReplyChange = useCallback((commentId: string, value: string) => {
    setReplyValues((prev) => ({
      ...prev,
      [commentId]: value,
    }));
  }, []);

  const handleReplySubmit = useCallback(
    (commentId: string) => {
      const trimmed = (replyValues[commentId] ?? '').trim();
      if (!trimmed) {
        return;
      }
      onSubmitReply?.(table.id, commentId, trimmed);
      setReplyValues((prev) => ({
        ...prev,
        [commentId]: '',
      }));
    },
    [onSubmitReply, replyValues, table.id],
  );

  const handleReplyEditStart = useCallback(
    (commentId: string, reply: TableReply) => {
      if (isEditingDisabled) {
        return;
      }
      setEditingReplyTarget({ commentId, replyId: reply.id });
      setEditingReplyValue(reply.content);
    },
    [isEditingDisabled],
  );

  const handleReplyEditCancel = useCallback(() => {
    setEditingReplyTarget(null);
    setEditingReplyValue('');
  }, []);

  const handleReplyEditSave = useCallback(() => {
    if (!editingReplyTarget) {
      return;
    }
    const trimmed = editingReplyValue.trim();
    if (!trimmed) {
      return;
    }
    onUpdateReply?.(
      table.id,
      editingReplyTarget.commentId,
      editingReplyTarget.replyId,
      trimmed,
    );
    setEditingReplyTarget(null);
    setEditingReplyValue('');
  }, [editingReplyTarget, editingReplyValue, onUpdateReply, table.id]);

  const handleReplyDelete = useCallback(
    (commentId: string, replyId: string) => {
      if (isEditingDisabled) {
        return;
      }
      if (
        editingReplyTarget &&
        editingReplyTarget.commentId === commentId &&
        editingReplyTarget.replyId === replyId
      ) {
        setEditingReplyTarget(null);
        setEditingReplyValue('');
      }
      onDeleteReply?.(table.id, commentId, replyId);
    },
    [editingReplyTarget, isEditingDisabled, onDeleteReply, table.id],
  );

  const handleCommentAreaClick = useCallback(
    (event: React.MouseEvent<HTMLElement>, commentId: string) => {
      if (
        (event.target as HTMLElement).closest('[data-comment-action="true"]')
      ) {
        return;
      }
      if (editingCommentId && editingCommentId !== commentId) {
        setEditingCommentId(null);
        setEditingCommentValue('');
      }
      closeCommentMenu();
      handleToggleReplySection(commentId);
    },
    [closeCommentMenu, editingCommentId, handleToggleReplySection],
  );

  useEffect(() => {
    if (!activeCommentMenuId) {
      commentMenuPortalRef.current = null;
    }
  }, [activeCommentMenuId]);

  const commentActionMenu =
    activeComment && commentMenuPosition
      ? createPortal(
          <div
            ref={(node) => {
              commentMenuPortalRef.current = node;
            }}
            onMouseDown={(event) => event.stopPropagation()}
            className="z-[1200] w-28 overflow-hidden rounded-md border border-my-border/60 bg-white shadow-[0_12px_24px_-12px_rgba(15,23,42,0.32)]"
            style={{
              position: 'fixed',
              top: commentMenuPosition.top,
              left: commentMenuPosition.left,
            }}
          >
            <button
              type="button"
              onClick={() => handleCommentEditStart(activeComment)}
              className="flex w-full items-center px-3 py-2 text-left text-xs text-my-black transition-colors hover:bg-gray-100"
            >
              수정
            </button>
            <button
              type="button"
              onClick={() => handleCommentDelete(activeComment.id)}
              className="flex w-full items-center px-3 py-2 text-left text-xs text-red-500 transition-colors hover:bg-red-50"
            >
              삭제
            </button>
          </div>,
          document.body,
        )
      : null;

  const commentFooter = (
    <div className="flex items-center gap-2.5 rounded-2xl bg-[#f5f6f8] px-3.5 py-2">
      <input
        value={commentValue}
        onChange={(event) => setCommentValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleCommentSubmit();
          }
        }}
        className="flex-1 bg-transparent text-sm text-my-black placeholder:text-my-gray-400 focus:outline-none"
        placeholder="Reply"
      />
      <button
        type="button"
        onClick={handleCommentSubmit}
        className="flex h-9 w-9 items-center justify-center disabled:cursor-not-allowed"
        disabled={!isCommentReady}
        aria-label="댓글 등록"
      >
        {isCommentReady ? (
          <SendIcon className="h-[30px] w-[30px]" />
        ) : (
          <UnsendIcon className="h-[30px] w-[30px]" />
        )}
      </button>
    </div>
  );

  const shouldEnableCommentScroll = comments.length > 1;

  const commentPanel = isCommentOpen ? (
    <div
      ref={commentPanelRef}
      className="absolute top-0 left-full ml-3 z-50 w-80 rounded-[20px] bg-white shadow-[0_20px_40px_-20px_rgba(15,23,42,0.18)]"
    >
      <div className="flex items-center justify-between border-b border-my-border/50 px-4 py-3">
        <h3 className="text-base font-semibold text-my-black">댓글</h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleCommentResolved?.(table.id);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-my-gray-500 transition-colors hover:bg-red-50 hover:text-red-500"
            aria-label="해결 완료"
            aria-pressed={isCommentResolved}
          >
            <CircleCheckIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onCloseComments?.();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-my-gray-500 transition-colors hover:bg-gray-100 hover:text-my-black"
            aria-label="닫기"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={commentListRef}
        className={`flex max-h-72 flex-col gap-6 px-4 py-4 ${
          shouldEnableCommentScroll
            ? 'overflow-y-auto pr-1'
            : 'overflow-visible'
        }`}
      >
        {comments.length === 0 ? (
          <p className="text-sm text-my-gray-500">첫 댓글을 남겨보세요.</p>
        ) : (
          comments.map((comment) => {
            const isReplySectionOpen = expandedReplyCommentId === comment.id;
            const replyValue = replyValues[comment.id] ?? '';
            const replies = comment.replies ?? [];

            return (
              <article
                key={comment.id}
                className="flex flex-col gap-2"
                onClick={(event) => handleCommentAreaClick(event, comment.id)}
              >
                <header className="relative flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-my-black">
                      {comment.author}
                    </span>
                    <span className="text-xs text-my-gray-500">
                      {comment.createdAt}
                    </span>
                  </div>
                  <button
                    ref={(node) => {
                      commentMenuButtonRefs.current[comment.id] = node;
                    }}
                    type="button"
                    disabled={isEditingDisabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (isEditingDisabled) {
                        return;
                      }
                      const buttonElement =
                        commentMenuButtonRefs.current[comment.id];
                      if (!buttonElement) {
                        return;
                      }
                      if (activeCommentMenuId === comment.id) {
                        closeCommentMenu();
                        return;
                      }
                      const rect = buttonElement.getBoundingClientRect();
                      const menuWidth = 112;
                      const menuHeight = 72;
                      const spacing = 6;

                      let left = rect.right - menuWidth;
                      const viewportWidth = window.innerWidth;
                      left = Math.min(left, viewportWidth - menuWidth - 8);
                      left = Math.max(left, 8);

                      let top = rect.bottom + spacing;
                      const viewportHeight = window.innerHeight;
                      if (top + menuHeight > viewportHeight - 8) {
                        top = Math.max(rect.top - spacing - menuHeight, 8);
                      }

                      setCommentMenuPosition({ top, left });
                      setActiveCommentMenuId(comment.id);
                    }}
                    className={`flex h-6 w-6 items-center justify-center rounded-md text-my-gray-400 transition-colors ${
                      isEditingDisabled
                        ? 'cursor-not-allowed opacity-40'
                        : 'hover:bg-gray-100 hover:text-my-black'
                    }`}
                    aria-label="댓글 메뉴"
                    data-comment-action="true"
                  >
                    <MoreIcon className="h-3.5 w-3.5" />
                  </button>
                </header>
                {editingCommentId === comment.id ? (
                  <div className="flex flex-col gap-2">
                    <textarea
                      value={editingCommentValue}
                      onChange={(event) =>
                        setEditingCommentValue(event.target.value)
                      }
                      rows={3}
                      className="w-full resize-none rounded-lg border border-my-border/80 bg-white px-3 py-2 text-sm text-my-black outline-none focus:border-blue"
                      data-comment-action="true"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleCommentEditCancel}
                        className="rounded-full px-3 py-1.5 text-xs font-medium text-my-gray-500 transition-colors hover:bg-gray-100 hover:text-my-black"
                        data-comment-action="true"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={handleCommentEditSave}
                        disabled={!editingCommentValue.trim()}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          editingCommentValue.trim()
                            ? 'bg-blue text-white hover:bg-blue/90'
                            : 'bg-my-gray-200 text-my-gray-400'
                        }`}
                        data-comment-action="true"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm text-my-black">
                    {comment.content}
                  </p>
                )}
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggleReplySection(comment.id);
                  }}
                  className="flex w-fit items-center gap-1 text-xs font-medium text-my-gray-500 transition-colors hover:text-my-black"
                  data-comment-action="true"
                >
                  {isReplySectionOpen ? '답글 숨기기' : '답글 달기'}
                  {replies.length > 0 ? (
                    <span className="text-[10px] font-semibold text-blue">
                      {replies.length}
                    </span>
                  ) : null}
                </button>
                {isReplySectionOpen ? (
                  <div
                    className="ml-4 flex flex-col gap-3 border-l border-my-border/40 pl-3 pt-1"
                    data-comment-action="true"
                  >
                    {replies.length > 0 ? (
                      replies.map((reply) => {
                        const isEditingThisReply =
                          editingReplyTarget?.commentId === comment.id &&
                          editingReplyTarget.replyId === reply.id;
                        return (
                          <div
                            key={reply.id}
                            className="flex flex-col gap-1 rounded-md bg-white/60 px-2 py-1"
                            data-comment-action="true"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-baseline gap-2">
                                <span className="text-xs font-semibold text-my-black">
                                  {reply.author}
                                </span>
                                <span className="text-[11px] text-my-gray-500">
                                  {reply.createdAt}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                {isEditingThisReply ? null : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleReplyEditStart(comment.id, reply);
                                      }}
                                      className="rounded-full px-2 py-1 text-[11px] font-medium text-my-gray-500 transition-colors hover:bg-gray-100 hover:text-my-black"
                                      data-comment-action="true"
                                    >
                                      수정
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleReplyDelete(comment.id, reply.id);
                                      }}
                                      className="rounded-full px-2 py-1 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-50"
                                      data-comment-action="true"
                                    >
                                      삭제
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                            {isEditingThisReply ? (
                              <div className="flex flex-col gap-2">
                                <textarea
                                  value={editingReplyValue}
                                  onChange={(event) =>
                                    setEditingReplyValue(event.target.value)
                                  }
                                  rows={2}
                                  className="w-full resize-none rounded-md border border-my-border/70 bg-white px-2 py-1 text-xs text-my-black outline-none focus:border-blue"
                                  data-comment-action="true"
                                />
                                <div className="flex justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleReplyEditCancel();
                                    }}
                                    className="rounded-full px-2 py-1 text-[11px] font-medium text-my-gray-500 transition-colors hover:bg-gray-100 hover:text-my-black"
                                    data-comment-action="true"
                                  >
                                    취소
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!editingReplyValue.trim()}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleReplyEditSave();
                                    }}
                                    className={`rounded-full px-2 py-1 text-[11px] font-medium transition-colors ${
                                      editingReplyValue.trim()
                                        ? 'bg-blue text-white hover:bg-blue/90'
                                        : 'bg-my-gray-200 text-my-gray-400'
                                    }`}
                                    data-comment-action="true"
                                  >
                                    저장
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="whitespace-pre-wrap text-xs text-my-black">
                                {reply.content}
                              </p>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-[11px] text-my-gray-400">
                        아직 등록된 답글이 없습니다.
                      </p>
                    )}
                    <div className="flex items-center gap-2 rounded-xl bg-[#f5f6f8] px-3 py-1.5">
                      <input
                        value={replyValue}
                        onChange={(event) =>
                          handleReplyChange(comment.id, event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            event.stopPropagation();
                            handleReplySubmit(comment.id);
                          }
                        }}
                        placeholder="답글 작성"
                        className="flex-1 bg-transparent text-xs text-my-black placeholder:text-my-gray-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={!replyValue.trim()}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleReplySubmit(comment.id);
                        }}
                        className={`text-xs font-semibold transition-colors ${
                          replyValue.trim()
                            ? 'text-blue hover:text-blue/80'
                            : 'text-my-gray-400'
                        }`}
                      >
                        등록
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>
      <div className="border-t border-my-border/50 px-4 py-3.5">
        {commentFooter}
      </div>
      {commentActionMenu}
    </div>
  ) : null;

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
          <div className="relative">
            <button
              ref={memoButtonRef}
              type="button"
              disabled={isEditingDisabled}
              onClick={(event) => {
                event.stopPropagation();
                if (isEditingDisabled) {
                  return;
                }
                if (onToggleComments) {
                  onToggleComments(table.id);
                } else {
                  memoAction.onClick?.(table.id);
                }
              }}
              className={`flex h-8 w-8 items-center justify-center rounded-md shadow ${
                memoAction.bgClass
              } ${isEditingDisabled ? 'cursor-not-allowed' : ''} ${
                isCommentOpen ? 'ring-2 ring-blue' : ''
              }`}
              aria-label={memoAction.label}
              title={memoAction.label}
              aria-pressed={isCommentOpen}
            >
              <memoAction.Icon className="h-[20px] w-[20px]" />
            </button>
            {commentPanel}
          </div>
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

export type { TableActionButton, TableComment, TableReply };
export default TableCard;
