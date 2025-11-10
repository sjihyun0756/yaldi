import React, { useCallback, useState } from 'react';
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
import { useWorkspace } from './WorkSpace';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 2;
const ZOOM_IN_FACTOR = 1.1;
const ZOOM_OUT_FACTOR = 0.9;
const ZOOM_EPSILON = 0.0001;

const RightSideBar: React.FC = () => {
  const { zoom, setZoom, setPan } = useWorkspace();
  const [isMiniMapOpen, setIsMiniMapOpen] = useState(false);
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

  const togglePanel = (panel: 'snapshot' | 'history' | 'comments' | 'ai') => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const clampZoom = useCallback(
    (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)),
    [],
  );

  const handleZoomChange = useCallback(
    (direction: 'in' | 'out') => {
      const zoomMultiplier =
        direction === 'in' ? ZOOM_IN_FACTOR : ZOOM_OUT_FACTOR;
      const canvasElement = document.querySelector<HTMLDivElement>(
        '[data-workspace-canvas="true"]',
      );
      const canvasRect = canvasElement?.getBoundingClientRect();
      const focalPoint = canvasRect
        ? { x: canvasRect.width / 2, y: canvasRect.height / 2 }
        : null;

      setZoom((prevZoom) => {
        const nextZoom = clampZoom(prevZoom * zoomMultiplier);
        if (nextZoom === prevZoom) {
          return prevZoom;
        }

        if (focalPoint) {
          setPan((prevPan) => {
            const worldX = (focalPoint.x - prevPan.x) / prevZoom;
            const worldY = (focalPoint.y - prevPan.y) / prevZoom;

            const nextPanX = focalPoint.x - worldX * nextZoom;
            const nextPanY = focalPoint.y - worldY * nextZoom;

            if (
              Math.abs(nextPanX - prevPan.x) < ZOOM_EPSILON &&
              Math.abs(nextPanY - prevPan.y) < ZOOM_EPSILON
            ) {
              return prevPan;
            }

            return { x: nextPanX, y: nextPanY };
          });
        }

        return nextZoom;
      });
    },
    [clampZoom, setPan, setZoom],
  );

  const handleZoomIn = useCallback(
    () => handleZoomChange('in'),
    [handleZoomChange],
  );
  const handleZoomOut = useCallback(
    () => handleZoomChange('out'),
    [handleZoomChange],
  );

  const isZoomInDisabled = zoom >= MAX_ZOOM - ZOOM_EPSILON;
  const isZoomOutDisabled = zoom <= MIN_ZOOM + ZOOM_EPSILON;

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
      <ZoomIn onClick={handleZoomIn} disabled={isZoomInDisabled} />
      <ZoomOut onClick={handleZoomOut} disabled={isZoomOutDisabled} />

      <MiniMapOverlay isOpen={isMiniMapOpen} />
    </div>
  );
};

export default RightSideBar;
