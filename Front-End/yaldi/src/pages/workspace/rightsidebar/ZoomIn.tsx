import React from 'react';
import ZoomInIcon from '../../../assets/icons/zoom-in-icon.svg?react';

interface ZoomInProps {
  onClick?: () => void;
}

const ZoomIn: React.FC<ZoomInProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('zoom-in 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="확대"
    >
      <ZoomInIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default ZoomIn;
