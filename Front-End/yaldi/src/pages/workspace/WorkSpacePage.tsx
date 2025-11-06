import React, { useState } from 'react';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import ErdHeader from '../../components/common/ErdHeader';

const WorkSpacePage: React.FC = () => {
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const handleToggleNotifications = () => {
    setHasUnreadNotifications(false);
  };

  return (
    <div className="flex flex-col h-screen w-full">
      <ErdHeader
        onToggleNotifications={handleToggleNotifications}
        hasUnreadNotifications={hasUnreadNotifications}
      />
      <div className="flex flex-1 overflow-hidden">
        <LeftSideBar />
        <div className="flex-1 bg-my-white">
          {/* 워크스페이스 메인 컨텐츠 영역 */}
        </div>
        <RightSideBar />
      </div>
    </div>
  );
};

export default WorkSpacePage;
