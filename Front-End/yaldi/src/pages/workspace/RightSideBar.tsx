import React, { useState } from 'react';
import SnapShot from './rightsidebar/SnapShot';
import Dto from './rightsidebar/Dto';
import VersionSave from './rightsidebar/VersionSave';
import History from './rightsidebar/History';
import Chat from './rightsidebar/Chat';
import Share from './rightsidebar/Share';
import AiChat from './rightsidebar/AiChat';
import MiniMap, { MiniMapOverlay } from './rightsidebar/MiniMap';
import ZoomIn from './rightsidebar/ZoomIn';
import ZoomOut from './rightsidebar/ZoomOut';

const RightSideBar: React.FC = () => {
  const [isMiniMapOpen, setIsMiniMapOpen] = useState(true);
  const [activePanel, setActivePanel] = useState<
    'snapshot' | 'history' | 'comments' | 'ai' | null
  >(null);
  const [activeModalCount, setActiveModalCount] = useState(0);

  const handleModalChange = (isOpen: boolean) => {
    setActiveModalCount((prev) => {
      const next = prev + (isOpen ? 1 : -1);
      return next < 0 ? 0 : next;
    });
  };

  const isDimmed = activeModalCount > 0;

  const togglePanel = (
    panel: 'snapshot' | 'history' | 'comments' | 'ai',
  ) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  return (
    <div className="w-12 bg-my-white border-l border-my-border flex flex-col items-center py-4 overflow-y-auto">
      <SnapShot
        isOpen={activePanel === 'snapshot'}
        onToggle={() => togglePanel('snapshot')}
        onClose={() => setActivePanel(null)}
        dimmed={isDimmed}
      />
      <Dto />
      <VersionSave onModalChange={handleModalChange} />
      <History
        isOpen={activePanel === 'history'}
        onToggle={() => togglePanel('history')}
        onClose={() => setActivePanel(null)}
        dimmed={isDimmed}
      />
      <Chat
        isOpen={activePanel === 'comments'}
        onToggle={() => togglePanel('comments')}
        onClose={() => setActivePanel(null)}
        dimmed={isDimmed}
      />
      <Share onModalChange={handleModalChange} />
      <AiChat
        isOpen={activePanel === 'ai'}
        onToggle={() => togglePanel('ai')}
        onClose={() => setActivePanel(null)}
        dimmed={isDimmed}
      />

      <div className="flex-grow" />

      <MiniMap onClick={() => setIsMiniMapOpen((prev) => !prev)} />
      <ZoomIn />
      <ZoomOut />

      <MiniMapOverlay isOpen={isMiniMapOpen} />
    </div>
  );
};

export default RightSideBar;
