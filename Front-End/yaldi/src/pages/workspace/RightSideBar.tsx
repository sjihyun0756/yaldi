import React, { useState, useEffect } from 'react';
import SnapshotIcon from '../../assets/icons/snapshot_icon.svg?react';
import ShareIcon from '../../assets/icons/share_icon.svg?react';
import DtoIcon from '../../assets/icons/dto_icon.svg?react';
import ImportIcon from '../../assets/icons/import_icon.svg?react';
import ExportIcon from '../../assets/icons/export_icon.svg?react';
import SaveIcon from '../../assets/icons/save_icon.svg?react';
import AiChatIcon from '../../assets/icons/ai_chat_icon.svg?react';
import ModalSmall from '../../components/common/ModalSmall';
import InputBox from '../../components/common/InputBox';
import CopyIcon from '../../assets/icons/copy_icon.svg?react';
import BuildSuccessIcon from '../../assets/icons/build_success_icon.svg?react';
import LinedButton from '../../components/common/LinedButton';
import FilledButton from '../../components/common/FilledButton';

const RightSideBar: React.FC = () => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState(false);

  // TODO: 실제 프로젝트 ID를 가져와서 링크 생성
  const shareLink = 'https://yaldi.co.kr/project/1234567890';

  // 토스트 메시지 자동 숨김
  useEffect(() => {
    if (showCopyToast) {
      const timer = setTimeout(() => {
        setShowCopyToast(false);
      }, 2000); // 2초 후 자동으로 사라짐

      return () => clearTimeout(timer);
    }
  }, [showCopyToast]);

  const handleIconClick = (iconName: string) => {
    if (iconName === 'share') {
      setIsShareModalOpen(true);
    } else if (iconName === 'save') {
      setIsSaveModalOpen(true);
    } else {
      console.log(`${iconName} 아이콘 클릭`);
      // TODO: 각 아이콘 기능 구현
    }
  };

  const handleSaveConfirm = () => {
    // TODO: 버전 저장 API 호출
    console.log('버전 저장');
    setIsSaveModalOpen(false);
  };

  const handleSaveCancel = () => {
    setIsSaveModalOpen(false);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setShowCopyToast(true);
    } catch (err) {
      console.error('링크 복사 실패:', err);
    }
  };

  return (
    <div className="w-12 bg-my-white border-l border-my-border flex flex-col items-center py-4 overflow-y-auto">
      {/* 상단 그룹 */}
      {/* 카메라/스냅샷 아이콘 */}
      <button
        onClick={() => handleIconClick('snapshot')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="스냅샷"
      >
        <SnapshotIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 공유 아이콘 */}
      <button
        onClick={() => handleIconClick('share')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="공유"
      >
        <ShareIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* DTO 아이콘 */}
      <button
        onClick={() => handleIconClick('dto')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="DTO"
      >
        <DtoIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 중간 공간 */}
      <div className="flex-grow" />

      {/* 하단 그룹 */}
      {/* 업로드/임포트 아이콘 */}
      <button
        onClick={() => handleIconClick('import')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="임포트"
      >
        <ImportIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 다운로드/익스포트 아이콘 */}
      <button
        onClick={() => handleIconClick('export')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="익스포트"
      >
        <ExportIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 저장 아이콘 */}
      <button
        onClick={() => handleIconClick('save')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="저장"
      >
        <SaveIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* AI 채팅 아이콘 */}
      <button
        onClick={() => handleIconClick('ai-chat')}
        className="w-8 h-8 flex items-center justify-center mb-2 hover:bg-ai-chat rounded transition-colors"
        aria-label="AI 채팅"
      >
        <AiChatIcon className="w-5 h-5 text-my-black" />
      </button>

      {/* 프로젝트 공유 모달 */}
      <ModalSmall
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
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

      {/* 버전 저장 확인 모달 */}
      <ModalSmall
        isOpen={isSaveModalOpen}
        onClose={handleSaveCancel}
        title="버전 저장"
      >
        <div className="flex flex-col gap-6 w-full py-2">
          <p className="text-my-black text-base font-pretendard text-center">
            버전을 저장하시겠습니까?
          </p>

          <div className="flex gap-3 justify-center">
            <LinedButton
              label="취소"
              onClick={handleSaveCancel}
              size="px-6 py-2"
            />
            <FilledButton
              label="확인"
              onClick={handleSaveConfirm}
              size="px-6 py-2"
            />
          </div>
        </div>
      </ModalSmall>

      {/* 복사 성공 토스트 메시지 */}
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
    </div>
  );
};

export default RightSideBar;
