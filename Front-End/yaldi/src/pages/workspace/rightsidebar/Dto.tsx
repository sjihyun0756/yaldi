import React from 'react';
import DtoIcon from '../../../assets/icons/dto-icon.svg?react';

interface DtoProps {
  onClick?: () => void;
  isActive?: boolean;
}

const Dto: React.FC<DtoProps> = ({ onClick, isActive = false }) => {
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
      className={`w-8 h-8 flex items-center justify-center mb-2 rounded transition-colors border ${
        isActive
          ? 'bg-blue/10 border-blue text-blue'
          : 'border-transparent hover:bg-ai-chat text-my-black'
      }`}
      aria-label="DTO"
      aria-pressed={isActive}
      title="DTO"
    >
      <DtoIcon
        className={`w-5 h-5 ${isActive ? 'text-blue' : 'text-my-black'}`}
      />
    </button>
  );
};

export default Dto;
