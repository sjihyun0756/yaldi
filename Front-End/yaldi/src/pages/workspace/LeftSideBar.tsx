import React from 'react';
import Cursor from './leftsidebar/Cursor';
import MultiSelection from './leftsidebar/MultiSelection';
import Handle from './leftsidebar/Handle';
import AddTable from './leftsidebar/AddTable';
import Memo from './leftsidebar/Memo';
import Import from './leftsidebar/Import';
import Export from './leftsidebar/Export';
import Relation013 from './leftsidebar/Relation013';
import Relation011 from './leftsidebar/Relation011';
import Relation01 from './leftsidebar/Relation01';
import Relation13 from './leftsidebar/Relation13';
import Relation11 from './leftsidebar/Relation11';
import Relation1 from './leftsidebar/Relation1';

const LeftSideBar: React.FC = () => {
  const handleIconClick = (iconName: string) => {
    console.log(`${iconName} 아이콘 클릭`);
  };

  return (
    <div className="w-12 bg-my-white border-r border-my-border flex flex-col items-center py-4 overflow-y-auto">
      <Cursor onClick={() => handleIconClick('cursor')} />
      <MultiSelection onClick={() => handleIconClick('multi-select')} />
      <Handle onClick={() => handleIconClick('hand')} />
      <AddTable onClick={() => handleIconClick('add-table')} />
      <Memo onClick={() => handleIconClick('memo')} />

      {/* 구분선 */}
      <div className="w-6 h-px bg-my-border my-2" />

      <Relation013 onClick={() => handleIconClick('013-relation')} />
      <Relation011 onClick={() => handleIconClick('01-relation-1')} />
      <Relation01 onClick={() => handleIconClick('01-relation')} />
      <Relation13 onClick={() => handleIconClick('13-relation')} />
      <Relation11 onClick={() => handleIconClick('11-relation')} />
      <Relation1 onClick={() => handleIconClick('1-relation')} />

      <div className="mt-auto flex flex-col items-center">
        <div className="w-6 h-px bg-my-border my-2" />
        <Import onClick={() => handleIconClick('import')} />
        <Export onClick={() => handleIconClick('export')} />
      </div>
    </div>
  );
};

export default LeftSideBar;
