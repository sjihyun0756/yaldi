import React, { useState, useEffect } from 'react';
import ShareIcon from '../../../assets/icons/share_icon.svg?react';
import CopyIcon from '../../../assets/icons/copy_icon.svg?react';
import BuildSuccessIcon from '../../../assets/icons/build_success_icon.svg?react';
import ModalSmall from '../../../components/common/ModalSmall';
import InputBox from '../../../components/common/InputBox';

interface ShareProps {
  shareLink?: string;
  onModalChange?: (open: boolean) => void;
}

const Share: React.FC<ShareProps> = ({
  shareLink = 'https://yaldi.co.kr/project/1234567890',
  onModalChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);

  const handleOpen = () => {
    setIsModalOpen(true);
    onModalChange?.(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    onModalChange?.(false);
  };

  useEffect(() => {
    if (!showCopyToast) return;

    const timer = window.setTimeout(() => {
      setShowCopyToast(false);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [showCopyToast]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setShowCopyToast(true);
    } catch (error) {
      console.error('링크 복사 실패:', error);
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="공유"
      >
        <ShareIcon className="w-5 h-5 text-my-black" />
      </button>

      <ModalSmall
        isOpen={isModalOpen}
        onClose={handleClose}
        title="프로젝트 공유 링크"
      >
        <div className="flex flex-col gap-4 w-full">
          <p className="text-my-black text-base font-pretendard">
            아래 링크를 통해 뷰어를 초대하세요.
          </p>

          <div className="flex flex-col gap-2">
            <label className="text-my-black text-sm font-semibold font-pretendard">
              링크
            </label>
            <div className="flex gap-2">
              <InputBox
                type="text"
                value={shareLink}
                readOnly
                className="flex-1"
                size="px-[20px] py-[10px]"
              />
              <button
                onClick={handleCopyLink}
                className="px-2 py-2 border-2 border-my-border rounded-[10px] hover:bg-gray-50 active:bg-gray-100 active:scale-95 transition-all duration-150 flex items-center justify-center"
                aria-label="링크 복사"
              >
                <CopyIcon className="w-5 h-5 text-my-black" />
              </button>
            </div>
          </div>
        </div>
      </ModalSmall>

      {showCopyToast && (
        <div className="fixed bottom-6 left-1/2 z-50">
          <div className="transform -translate-x-1/2">
            <div className="bg-my-black text-my-white px-6 py-3 rounded-[10px] shadow-lg flex items-center gap-2 animate-fadeIn">
              <BuildSuccessIcon className="w-5 h-5" />
              <span className="font-pretendard text-sm font-medium">
                링크가 복사되었습니다.
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Share;
