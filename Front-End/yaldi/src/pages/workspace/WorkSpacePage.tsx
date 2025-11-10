import React from 'react';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import WorkspaceCanvas from './WorkspaceCanvas';
import { WorkspaceProvider } from './WorkSpace';

const WorkSpacePage: React.FC = () => {
  return (
    <WorkspaceProvider>
      <div className="flex w-full flex-col">
        <div className="flex h-[calc(100vh-70px)] min-h-[calc(100vh-70px)] overflow-hidden bg-my-white">
          <LeftSideBar />
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <WorkspaceCanvas />
          </div>
          <RightSideBar />
        </div>
      </div>
    </WorkspaceProvider>
  );
};

export default WorkSpacePage;
