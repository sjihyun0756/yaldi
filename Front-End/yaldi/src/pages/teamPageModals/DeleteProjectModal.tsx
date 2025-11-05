import React from 'react';
import ModalSmall from '../../components/common/ModalSmall';
import WarningButton from '../../components/common/WarningButton';


interface ModalProps extends React.ComponentPropsWithoutRef<'div'> {
  isOpen: boolean;
  projectKey: number | null;
  onClose: () => void;
  onConfirm: (projectKey: number) => void;
}


const DeleteProjectModal: React.FC<ModalProps> = ({
  isOpen,
  projectKey,
  onClose,
  onConfirm,
  ...rest
}) => {


  const WARNING_MESSAGE = (<p>프로젝트를 삭제하면 복구할 수 없습니다.<br/> 정말로 삭제하시겠습니까?</p>)

  const handleConfirm = () => {
    console.log("진짜 삭제 요청.");
    if (projectKey) onConfirm(projectKey);
  }

  return (
    <>
      {projectKey && <ModalSmall isOpen={isOpen} onClose={onClose} title="프로젝트 삭제" {...rest}>
        {/* children Prop으로 전달할 Content를 여기에 직접 렌더링합니다. */}
        <div className='flex w-full flex-col items-center justify-between gap-4 p-2.5'>

          <div className='flex w-full text-my-black items-center justify-center gap-4'>
            {WARNING_MESSAGE}
          </div>
          <div className='flex w-full justify-end items-center gap-4'>
            <WarningButton label="삭제하기" onClick={handleConfirm} />
          </div>
        </div>
      </ModalSmall>}
    </>
  )
};

export default DeleteProjectModal;