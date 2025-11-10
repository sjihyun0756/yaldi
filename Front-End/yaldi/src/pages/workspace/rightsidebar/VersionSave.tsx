import React, { useState } from 'react';
import SaveIcon from '../../../assets/icons/save_icon.svg?react';
import ModalSmall from '../../../components/common/ModalSmall';
import LinedButton from '../../../components/common/LinedButton';
import FilledButton from '../../../components/common/FilledButton';

interface VersionSaveProps {
  onConfirm?: () => void;
  onModalChange?: (open: boolean) => void;
}

const VersionSave: React.FC<VersionSaveProps> = ({
  onConfirm,
  onModalChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      console.log('버전 저장');
    }
    setIsModalOpen(false);
    onModalChange?.(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    onModalChange?.(false);
  };

  return (
    <>
      <button
        onClick={() => {
          setIsModalOpen(true);
          onModalChange?.(true);
        }}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="저장"
      >
        <SaveIcon className="w-5 h-5 text-my-black" />
      </button>

      <ModalSmall isOpen={isModalOpen} onClose={handleCancel} title="버전 저장">
        <div className="flex flex-col gap-6 w-full py-2">
          <p className="text-my-black text-base font-pretendard text-center">
            버전을 저장하시겠습니까?
          </p>

          <div className="flex gap-3 justify-center">
            <LinedButton label="취소" onClick={handleCancel} size="px-6 py-2" />
            <FilledButton
              label="확인"
              onClick={handleConfirm}
              size="px-6 py-2"
            />
          </div>
        </div>
      </ModalSmall>
    </>
  );
};

export default VersionSave;
