import React from 'react';
import SnapshotIcon from '../../assets/icons/snapshot_icon.svg?react';
import ShareIcon from '../../assets/icons/share_icon.svg?react';
import DtoIcon from '../../assets/icons/dto_icon.svg?react';
import ImportIcon from '../../assets/icons/import_icon.svg?react';
import ExportIcon from '../../assets/icons/export_icon.svg?react';
import SaveIcon from '../../assets/icons/save_icon.svg?react';
import AiChatIcon from '../../assets/icons/ai_chat_icon.svg?react';

const RightSideBar: React.FC = () => {
  const handleIconClick = (iconName: string) => {
    console.log(`${iconName} 아이콘 클릭`);
    // TODO: 각 아이콘 기능 구현
  };

  return (
    <div className="w-12 bg-my-white border-l border-my-border flex flex-col items-center py-4 overflow-y-auto">
      {/* 상단 그룹 */}
      {/* 카메라/스냅샷 아이콘 */}
      <button
        onClick={() => handleIconClick('snapshot')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="스냅샷"
      >
        <SnapshotIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 공유 아이콘 */}
      <button
        onClick={() => handleIconClick('share')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="공유"
      >
        <ShareIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* DTO 아이콘 */}
      <button
        onClick={() => handleIconClick('dto')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="DTO"
      >
        <DtoIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 중간 공간 */}
      <div className="flex-grow" />

      {/* 하단 그룹 */}
      {/* 업로드/임포트 아이콘 */}
      <button
        onClick={() => handleIconClick('import')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="임포트"
      >
        <ImportIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 다운로드/익스포트 아이콘 */}
      <button
        onClick={() => handleIconClick('export')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="익스포트"
      >
        <ExportIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 저장 아이콘 */}
      <button
        onClick={() => handleIconClick('save')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="저장"
      >
        <SaveIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* AI 채팅 아이콘 */}
      <button
        onClick={() => handleIconClick('ai-chat')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="AI 채팅"
      >
        <AiChatIcon className="w-5 h-5 text-my-black" />
      </button>
    </div>
  );
};

export default RightSideBar;
