import React, { useEffect, useState } from 'react';
import SaveIcon from '../../../assets/icons/save_icon.svg?react';
import ModalSmall from '../../../components/common/ModalSmall';
import LinedButton from '../../../components/common/LinedButton';
import FilledButton from '../../../components/common/FilledButton';
import ToggleButton from '../../../components/common/ToggleButton';

interface VersionSavePayload {
  name: string;
  description?: string;
  isPublic: boolean;
}

interface VersionSaveProps {
  onConfirm?: (payload: VersionSavePayload) => void;
  onModalChange?: (open: boolean) => void;
}

const VersionSave: React.FC<VersionSaveProps> = ({
  onConfirm,
  onModalChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [versionName, setVersionName] = useState('');
  const [versionDescription, setVersionDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);

  const isNameValid = versionName.trim().length > 0;

  useEffect(() => {
    if (!isModalOpen) {
      setVersionName('');
      setVersionDescription('');
      setIsPublic(false);
      setHasTriedSubmit(false);
    }
  }, [isModalOpen]);

  const handleConfirm = () => {
    setHasTriedSubmit(true);

    if (!isNameValid) {
      return;
    }

    const trimmedName = versionName.trim();
    const trimmedDescription = versionDescription.trim();

    if (onConfirm) {
      onConfirm({
        name: trimmedName,
        description: trimmedDescription.length > 0 ? trimmedDescription : undefined,
        isPublic,
      });
    } else {
      console.log('버전 저장', {
        name: trimmedName,
        description: trimmedDescription,
        visibility: isPublic ? 'public' : 'private',
      });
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
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-my-black text-sm font-pretendard">
              <span className="text-base">
                버전 이름 <span className="text-my-red">*</span>
              </span>
              <input
                type="text"
                value={versionName}
                onChange={(event) => setVersionName(event.target.value)}
                placeholder="버전 이름을 입력하세요."
                className={`w-full rounded-[10px] border px-4 py-3 text-base outline-none transition-colors ${
                  hasTriedSubmit && !isNameValid
                    ? 'border-my-red focus:border-my-red'
                    : 'border-my-border focus:border-my-blue'
                }`}
              />
              {hasTriedSubmit && !isNameValid && (
                <span className="text-xs text-my-red">버전 이름은 필수 입력 항목입니다.</span>
              )}
            </label>

            <label className="flex flex-col gap-2 text-my-black text-sm font-pretendard">
              <span className="text-base">
                버전 설명 <span className="text-my-black/40">(선택)</span>
              </span>
              <textarea
                rows={3}
                value={versionDescription}
                onChange={(event) => setVersionDescription(event.target.value)}
                placeholder="버전에 대한 설명을 입력하세요."
                className="w-full resize-none rounded-[10px] border border-my-border px-4 py-3 text-base outline-none transition-colors focus:border-my-blue"
              />
            </label>

            <div className="flex items-center justify-between rounded-[10px] border border-my-border px-4 py-3">
              <div className="flex flex-col gap-1">
                <span className="text-base text-my-black font-pretendard">공개 여부</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-pretendard text-my-black">
                  {isPublic ? 'Public' : 'Private'}
                </span>
                <ToggleButton isOn={isPublic} onToggle={() => setIsPublic((prev) => !prev)} className="h-[30px]" />
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <LinedButton label="취소" onClick={handleCancel} size="px-6 py-2" />
            <FilledButton
              label="확인"
              onClick={handleConfirm}
              disabled={!isNameValid}
              size="px-6 py-2"
            />
          </div>
        </div>
      </ModalSmall>
    </>
  );
};

export default VersionSave;
