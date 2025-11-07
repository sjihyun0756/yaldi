import React from 'react';
import SnapshotIcon from '../../../assets/icons/snapshot_icon.svg?react';

interface SnapShotProps {
  onClick?: () => void;
}

const SnapShot: React.FC<SnapShotProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('snapshot 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="스냅샷"
    >
      <SnapshotIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default SnapShot;
