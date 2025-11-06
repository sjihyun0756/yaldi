import React from 'react';
import CursorIcon from '../../assets/icons/cursor_icon.svg?react';
import MultiSelectIcon from '../../assets/icons/multi_select_icon.svg?react';
import HandIcon from '../../assets/icons/hand_icon.svg?react';
import MemoIcon from '../../assets/icons/memo_icon.svg?react';
import RelationIcon011 from '../../assets/icons/01_relation_icon-1.svg?react';
import RelationIcon1 from '../../assets/icons/1_relation_icon.svg?react';
import RelationIcon01 from '../../assets/icons/01_relation_icon.svg?react';
import RelationIcon11 from '../../assets/icons/11_relation_icon.svg?react';
import RelationIcon13 from '../../assets/icons/13_relation_icon.svg?react';
import RelationIcon013 from '../../assets/icons/013_relation_icon.svg?react';
import AddTableIcon from '../../assets/icons/add_table_icon.svg?react';

const LeftSideBar: React.FC = () => {
  const handleIconClick = (iconName: string) => {
    console.log(`${iconName} 아이콘 클릭`);
  };

  return (
    <div className="w-12 bg-my-white border-r border-my-border flex flex-col items-center py-4 overflow-y-auto">
      {/* 마우스 포인터 */}
      <button
        onClick={() => handleIconClick('cursor')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="커서"
      >
        <CursorIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 점선 사각형 */}
      <button
        onClick={() => handleIconClick('multi-select')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="다중 선택"
      >
        <MultiSelectIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 손 아이콘 */}
      <button
        onClick={() => handleIconClick('hand')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="손"
      >
        <HandIcon className="w-6 h-6 text-my-black" />
      </button>

      {/* 테이블 추가 */}
      <button
        onClick={() => handleIconClick('add-table')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="테이블 추가"
      >
        <AddTableIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 메모 아이콘 */}
      <button
        onClick={() => handleIconClick('memo')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="메모"
      >
        <MemoIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 구분선 */}
      <div className="w-6 h-px bg-my-border my-2" />

      {/* 013_relation_icon */}
      <button
        onClick={() => handleIconClick('013-relation')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="013 relation"
      >
        <RelationIcon013 className="w-6 h-6 text-my-black" />
      </button>

      {/* 01_relation_icon-1 */}
      <button
        onClick={() => handleIconClick('01-relation-1')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="01 relation 1"
      >
        <RelationIcon011 className="w-6 h-6 text-my-black" />
      </button>

      {/* 01_relation_icon */}
      <button
        onClick={() => handleIconClick('01-relation')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="01 relation"
      >
        <RelationIcon01 className="w-6 h-6 text-my-black" />
      </button>

      {/* 13_relation_icon */}
      <button
        onClick={() => handleIconClick('13-relation')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="13 relation"
      >
        <RelationIcon13 className="w-6 h-6 text-my-black" />
      </button>

      {/* 11_relation_icon */}
      <button
        onClick={() => handleIconClick('11-relation')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="11 relation"
      >
        <RelationIcon11 className="w-6 h-6 text-my-black" />
      </button>

      {/* 1_relation_icon */}
      <button
        onClick={() => handleIconClick('1-relation')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="1 relation"
      >
        <RelationIcon1 className="w-6 h-6 text-my-black" />
      </button>
    </div>
  );
};

export default LeftSideBar;
