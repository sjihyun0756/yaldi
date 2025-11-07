import React from 'react';
import DtoIcon from '../../../assets/icons/dto_icon.svg?react';

interface DtoProps {
  onClick?: () => void;
}

const Dto: React.FC<DtoProps> = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      console.log('dto 아이콘 클릭');
    }
  };

  return (
    <button
      onClick={handleClick}
      className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
      aria-label="DTO"
    >
      <DtoIcon className="w-5 h-5 text-my-black" />
    </button>
  );
};

export default Dto;
