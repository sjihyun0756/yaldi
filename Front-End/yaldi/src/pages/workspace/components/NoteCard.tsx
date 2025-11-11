import React, { useCallback, useEffect, useRef, useState } from 'react';
import DeleteIcon from '../../../assets/icons/delete_icon.svg?react';
import type { WorkspaceNote } from '../WorkSpace';

type NoteCardProps = {
  note: WorkspaceNote;
  onChangeContent: (noteId: string, content: string) => void;
  onDelete: (noteId: string) => void;
  autoFocus?: boolean;
};

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onChangeContent,
  onDelete,
  autoFocus = false,
}) => {
  const [value, setValue] = useState(note.content);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setValue(note.content);
  }, [note.content]);

  useEffect(() => {
    if (!autoFocus) {
      return;
    }
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.select();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [autoFocus]);

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextValue = event.target.value;
      setValue(nextValue);
      onChangeContent(note.id, nextValue);
    },
    [note.id, onChangeContent],
  );

  const handleDelete = useCallback(() => {
    onDelete(note.id);
  }, [note.id, onDelete]);

  return (
    <div
      data-note-id={note.id}
      className="absolute flex w-[200px] flex-col overflow-hidden rounded-lg bg-[#d0c958] shadow-md"
      style={{
        left: `${note.x}px`,
        top: `${note.y}px`,
        zIndex: 20,
      }}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-center justify-between bg-[#c7bf4f] px-3 py-1 text-xs font-semibold text-my-gray-700">
        <span>메모</span>
        <button
          type="button"
          onClick={handleDelete}
          className="flex h-5 w-5 items-center justify-center rounded-full text-my-gray-600 transition-colors hover:bg-black/10 hover:text-my-black"
          aria-label="메모 삭제"
        >
          <DeleteIcon className="h-3 w-3" />
        </button>
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        rows={6}
        className="min-h-[120px] w-full resize-none bg-transparent px-3 pb-3 pt-2 text-sm text-my-black outline-none"
        placeholder="메모를 입력하세요..."
      />
    </div>
  );
};

export default NoteCard;
