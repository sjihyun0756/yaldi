import React from 'react';
import ModalSmall from '../../components/common/ModalSmall';
import WarningButton from '../../components/common/WarningButton';


interface ModalProps extends React.ComponentPropsWithoutRef<'div'> {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}


const WithdrawModal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  ...rest
}) => {


  const WITHDRAW_MESSAGE: string = "삭제된 계정은 복구할 수 없습니다. 정말로 탈퇴하시겠습니까?";
  
  const handleWithdraw = () => {
    console.log("진짜 탈퇴 요청.");
    onConfirm();
  }

  return (
    <ModalSmall isOpen={isOpen} onClose={onClose} title="탈퇴" {...rest}>
      {/* children Prop으로 전달할 Content를 여기에 직접 렌더링합니다. */}
      <div className='flex w-full flex-col items-center justify-between gap-4 p-2.5'>

        <div className='flex w-full text-my-black items-center justify-between gap-4'>
          {WITHDRAW_MESSAGE}
        </div>
        <div className='flex w-full justify-end items-center gap-4'>
          <WarningButton label="탈퇴하기" onClick={handleWithdraw} />
        </div>
      </div>
    </ModalSmall>
  )
};

export default WithdrawModal;