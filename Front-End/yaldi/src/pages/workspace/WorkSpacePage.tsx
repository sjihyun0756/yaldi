import React, { useCallback, useEffect, useState } from 'react';
import LeftSideBar from './LeftSideBar';
import RightSideBar from './RightSideBar';
import WorkspaceCanvas from './WorkspaceCanvas';
import { WorkspaceProvider, useWorkspace } from './WorkSpace';
import ImportModal from './components/ImportModal';
import ExportModal from './components/ExportModal';
import type { ExportDatabase } from './components/ExportModal';
import BuildSuccessIcon from '../../assets/icons/build_success_icon.svg?react';

const dummySqlPreview: Record<ExportDatabase, string> = {
  mysql: `-- MySQL Export 예시
CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO customers (name, email)
VALUES
  ('홍길동', 'hong.gildong@example.com'),
  ('김영희', 'kim.younghee@example.com');`,
  postgresql: `-- PostgreSQL Export 예시
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO customers (name, email)
VALUES
  ('홍길동', 'hong.gildong@example.com'),
  ('김영희', 'kim.younghee@example.com');`,
};

const WorkspaceLayout: React.FC = () => {
  const { activeTool, setActiveTool } = useWorkspace();
  const [sqlPreview, setSqlPreview] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);

  const handleCloseImportModal = useCallback(() => {
    setActiveTool('cursor');
  }, [setActiveTool]);

  const handleCloseExportModal = useCallback(() => {
    setActiveTool('cursor');
    setSqlPreview('');
    setIsPreviewLoading(false);
    setIsCopying(false);
    setShowCopyToast(false);
  }, [setActiveTool]);

  const handlePreviewClick = useCallback((database: ExportDatabase) => {
    setIsPreviewLoading(true);
    setTimeout(() => {
      setSqlPreview(dummySqlPreview[database]);
      setIsPreviewLoading(false);
    }, 400);
  }, []);

  const handleCopyClick = useCallback(
    async (database: ExportDatabase) => {
      const textToCopy =
        sqlPreview && sqlPreview.trim().length > 0
          ? sqlPreview
          : dummySqlPreview[database];

      if (!textToCopy) {
        return;
      }

      if (!sqlPreview || sqlPreview.trim().length === 0) {
        setSqlPreview(dummySqlPreview[database]);
      }

      setIsCopying(true);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = textToCopy;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        setShowCopyToast(true);
      } catch (error) {
        console.error('SQL 복사에 실패했습니다.', error);
      } finally {
        setIsCopying(false);
      }
    },
    [sqlPreview],
  );

  useEffect(() => {
    if (!showCopyToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setShowCopyToast(false);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [showCopyToast]);

  const isImportModalOpen = activeTool === 'import';
  const isExportModalOpen = activeTool === 'export';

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
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={handleCloseExportModal}
        sqlPreview={sqlPreview}
        onClickPreview={handlePreviewClick}
        onClickDownload={handleCopyClick}
        isPreviewLoading={isPreviewLoading}
        isDownloadLoading={isCopying}
      />
      {showCopyToast && (
        <div className="fixed bottom-6 left-1/2 z-50">
          <div className="-translate-x-1/2 transform">
            <div className="flex items-center gap-2 rounded-[10px] bg-my-black px-6 py-3 text-my-white shadow-lg animate-fadeIn">
              <BuildSuccessIcon className="h-5 w-5" />
              <span className="font-pretendard text-sm font-medium">
                SQL이 복사되었습니다.
              </span>
            </div>
          </div>
        </div>
      )}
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
