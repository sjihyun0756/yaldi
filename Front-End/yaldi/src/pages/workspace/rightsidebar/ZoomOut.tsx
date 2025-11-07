import React from 'react';
import ZoomOutIcon from '../../../assets/icons/zoom-out-icon.svg?react';

interface ZoomOutProps {
  onClick?: () => void;
}

const ZoomOut: React.FC<ZoomOutProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('zoom-out 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center hover:bg-ai-chat rounded transition-colors"
      aria-label="축소"
    >
      <ZoomOutIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default ZoomOut;
