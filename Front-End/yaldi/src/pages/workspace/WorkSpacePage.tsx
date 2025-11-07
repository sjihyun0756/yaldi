import React, { useState } from 'react';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import ErdHeader from '../../components/common/ErdHeader';
import MiniMap from './rightsidebar/MiniMap';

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
        <div className="relative flex-1 bg-my-white overflow-hidden">
          <div className="h-full w-full">
            {/* TODO: 실제 워크스페이스 캔버스 렌더링 */}
          </div>
          <MiniMap />
        </div>
        <RightSideBar />
      </div>
    </div>
  );
};

export default WorkSpacePage;
