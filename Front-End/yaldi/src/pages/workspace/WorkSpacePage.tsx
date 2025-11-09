import React, { useState } from 'react';
import ErdHeader from '../../components/common/ErdHeader';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import WorkspaceCanvas from './WorkspaceCanvas';
import { WorkspaceProvider } from './WorkSpace';

const WorkSpacePage: React.FC = () => {
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  const handleToggleNotifications = () => {
    setHasUnreadNotifications(false);
  };

  return (
    <WorkspaceProvider>
      <div className="flex h-screen w-full flex-col">
        <ErdHeader
          onToggleNotifications={handleToggleNotifications}
          hasUnreadNotifications={hasUnreadNotifications}
        />
        <div className="flex flex-1 overflow-hidden">
          <LeftSideBar />
          <WorkspaceCanvas />
          <RightSideBar />
        </div>
      </div>
    </WorkspaceProvider>
  );
};

export default WorkSpacePage;

