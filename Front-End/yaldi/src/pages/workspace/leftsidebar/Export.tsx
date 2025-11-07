import React from 'react';
import ExportIcon from '../../../assets/icons/export_icon.svg?react';

interface ExportProps {
  onClick?: () => void;
}

const Export: React.FC<ExportProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('export 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="익스포트"
    >
      <ExportIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default Export;
