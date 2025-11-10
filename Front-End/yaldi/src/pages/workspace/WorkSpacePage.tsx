import React, { useCallback } from 'react';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import WorkspaceCanvas from './WorkspaceCanvas';
import { WorkspaceProvider, useWorkspace } from './WorkSpace';
import ImportModal from './components/ImportModal';

const WorkspaceLayout: React.FC = () => {
  const { activeTool, setActiveTool } = useWorkspace();

  const handleCloseImportModal = useCallback(() => {
    setActiveTool('cursor');
  }, [setActiveTool]);

  const isImportModalOpen = activeTool === 'import';

  return (
    <>
      <div className="flex w-full flex-col">
        <div className="flex h-[calc(100vh-70px)] min-h-[calc(100vh-70px)] overflow-hidden bg-my-white">
          <LeftSideBar />
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <WorkspaceCanvas />
          </div>
          <RightSideBar />
        </div>
      </div>

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={handleCloseImportModal}
      />
    </>
  );
};

const WorkSpacePage: React.FC = () => {
  return (
    <WorkspaceProvider>
      <WorkspaceLayout />
    </WorkspaceProvider>
  );
};

export default WorkSpacePage;
