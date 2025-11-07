import React from 'react';
import ImportIcon from '../../../assets/icons/import_icon.svg?react';

interface ImportProps {
  onClick?: () => void;
}

const Import: React.FC<ImportProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('import 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="임포트"
    >
      <ImportIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default Import;
