import React from 'react';
import { createPortal } from 'react-dom';
import MiniMapIcon from '../../../assets/icons/minimap-icon.svg?react';

interface MiniMapProps {
  onClick?: () => void;
}

const MiniMap: React.FC<MiniMapProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('minimap 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="미니맵"
    >
      <MiniMapIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default MiniMap;

type MiniMapEntity = {
  id: string;
  width: number;
  height: number;
  top: number;
  left: number;
};

const MINIMAP_WIDTH = 240;
const MINIMAP_HEIGHT = 160;
const SIDEBAR_WIDTH = 48; // w-12 = 3rem = 48px
const SIDEBAR_GUTTER = 24; // 여유 공간

const mockEntities: MiniMapEntity[] = [
  { id: 'entity-1', width: 70, height: 26, top: 18, left: 24 },
  { id: 'entity-2', width: 84, height: 26, top: 52, left: 120 },
  { id: 'entity-3', width: 64, height: 26, top: 94, left: 54 },
  { id: 'entity-4', width: 96, height: 26, top: 118, left: 132 },
];

interface MiniMapOverlayProps {
  isOpen: boolean;
}

export const MiniMapOverlay: React.FC<MiniMapOverlayProps> = ({ isOpen }) => {
  if (!isOpen) return null;

  const overlay = (
    <div
      className="fixed z-30"
      style={{
        bottom: 24,
        right: SIDEBAR_WIDTH + SIDEBAR_GUTTER,
      }}
    >
      <div
        className="relative overflow-hidden border border-my-border bg-white/40 shadow-md backdrop-blur-sm"
        style={{
          width: MINIMAP_WIDTH,
          height: MINIMAP_HEIGHT,
          backgroundImage:
            'linear-gradient(135deg, #f8f8f8 25%, transparent 25%), linear-gradient(225deg, #f8f8f8 25%, transparent 25%), linear-gradient(45deg, #f8f8f8 25%, transparent 25%), linear-gradient(315deg, #f8f8f8 25%, #ffffff 25%)',
          backgroundSize: '16px 16px',
          backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
        }}
      >
        <div className="absolute inset-0">
          <div
            className="absolute h-20 w-32 border-2 border-blue/70 bg-blue/10"
            style={{ top: 36, left: 52 }}
          />
        </div>

        {mockEntities.map((entity) => (
          <div
            key={entity.id}
            className="absolute border border-blue/40 bg-blue/10"
            style={{
              width: entity.width,
              height: entity.height,
              top: entity.top,
              left: entity.left,
            }}
          />
        ))}

        <svg
          className="absolute left-0 top-0 h-full w-full"
          viewBox={`0 0 ${MINIMAP_WIDTH} ${MINIMAP_HEIGHT}`}
          preserveAspectRatio="none"
        >
          <g stroke="rgba(48, 48, 48, 0.15)" strokeWidth="1.1" fill="none">
            <path d="M57 38 C80 60, 110 50, 136 64" />
            <path d="M87 126 C110 124, 134 104, 164 108" />
            <path d="M102 80 C128 94, 150 78, 174 96" strokeDasharray="4 4" />
          </g>
        </svg>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
};
