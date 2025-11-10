import React, { useState } from 'react';
import SnapshotIcon from '../../../assets/icons/snapshot_icon.svg?react';
import RestoreIcon from '../../../assets/icons/restore-icon.svg?react';
import ZoomInIcon from '../../../assets/icons/zoom-in-icon.svg?react';
import DeleteIcon from '../../../assets/icons/delete_icon.svg?react';
import ChatBox from '../../../components/common/ChatBox';
import ModalSmall from '../../../components/common/ModalSmall';

interface SnapShotProps {
  isOpen: boolean;
  onToggle?: () => void;
  onClose: () => void;
  dimmed?: boolean;
}

interface SnapshotItem {
  id: string;
  title: string;
  timestamp: string;
  author: string;
}

const initialSnapshots: SnapshotItem[] = [
  {
    id: 'snapshot-001',
    title: '인터랙션 검토안',
    timestamp: '오늘 오전 9:52',
    author: '김디자이너',
  },
  {
    id: 'snapshot-002',
    title: '모바일 대응 체크',
    timestamp: '어제 오후 8:15',
    author: '박개발',
  },
];

const SnapShot: React.FC<SnapShotProps> = ({
  isOpen,
  onToggle,
  onClose,
  dimmed = false,
}) => {
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>(initialSnapshots);
  const [snapshotToDelete, setSnapshotToDelete] = useState<SnapshotItem | null>(
    null,
  );
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleClick = () => {
    onToggle?.();
  };

  const footer = (
    <button
      type="button"
      className="w-full h-10 bg-blue text-my-white rounded-lg font-pretendard text-sm font-semibold hover:bg-my-gray-800 transition-colors"
    >
      새 스냅샷 만들기
    </button>
  );

  const handleDeleteClick = (snapshot: SnapshotItem) => {
    setSnapshotToDelete(snapshot);
    setIsDeleteModalOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setSnapshotToDelete(null);
  };

  const handleConfirmDelete = () => {
    if (!snapshotToDelete) {
      return;
    }

    setSnapshots((prev) =>
      prev.filter((snapshot) => snapshot.id !== snapshotToDelete.id),
    );
    handleCancelDelete();
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="스냅샷"
      >
        <SnapshotIcon className="w-5 h-5 text-my-black" />
      </button>

      <ChatBox
        isOpen={isOpen}
        onClose={onClose}
        title="스냅샷"
        footer={footer}
        dimmed={dimmed}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-my-gray-500 font-pretendard">
            저장된 스냅샷을 선택해 롤백하거나 확대해 확인할 수 있습니다.
          </p>

          {snapshots.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {snapshots.map((snapshot) => (
                <li
                  key={snapshot.id}
                  className="border border-my-border rounded-xl overflow-hidden"
                >
                  <div className="h-28 bg-my-gray-100 flex items-center justify-center text-xs text-my-gray-400 font-pretendard">
                    미리보기 준비 중
                  </div>
                  <div className="p-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-my-black font-pretendard">
                          {snapshot.title}
                        </p>
                        <p className="text-xs text-my-gray-400 font-pretendard">
                          {snapshot.timestamp} · {snapshot.author}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-my-gray-500">
                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center border border-my-border rounded-lg hover:bg-gray-50 transition-colors"
                          aria-label={`${snapshot.title} 롤백`}
                        >
                          <RestoreIcon className="w-4 h-4 text-my-black" />
                        </button>
                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center border border-my-border rounded-lg hover:bg-gray-50 transition-colors"
                          aria-label={`${snapshot.title} 확대`}
                        >
                          <ZoomInIcon className="w-4 h-4 text-my-black" />
                        </button>
                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center border border-my-border rounded-lg hover:bg-gray-50 transition-colors text-my-red-500"
                          aria-label={`${snapshot.title} 삭제`}
                          onClick={() => handleDeleteClick(snapshot)}
                        >
                          <DeleteIcon className="w-4 h-4 text-my-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-my-gray-400 font-pretendard">
              아직 저장된 스냅샷이 없습니다. 새 스냅샷을 만들어 보세요.
            </p>
          )}
        </div>
      </ChatBox>

      <ModalSmall
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        title="스냅샷 삭제"
      >
        <div className="flex flex-col gap-6">
          <p className="text-sm text-my-gray-600 font-pretendard leading-relaxed">
            {snapshotToDelete
              ? `'${snapshotToDelete.title}' 스냅샷을 삭제할까요? 삭제하면 되돌릴 수 없습니다.`
              : '선택된 스냅샷이 없습니다.'}
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelDelete}
              className="px-4 py-2 border border-my-border rounded-lg text-sm font-pretendard hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 rounded-lg text-sm font-pretendard font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors"
            >
              삭제
            </button>
          </div>
        </div>
      </ModalSmall>
    </>
  );
};

export default SnapShot;
