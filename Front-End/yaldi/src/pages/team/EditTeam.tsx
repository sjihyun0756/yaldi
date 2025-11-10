import React, { useCallback, useEffect, useState } from "react";
import ModalSmall from "../../components/common/ModalSmall";
import FilledButton from "../../components/common/FilledButton";
import InputBox from "../../components/common/InputBox";
import { type Team } from "../../types/teams";

interface EditTeamProps {
  isOpen: boolean;
  team: Team;
  onClose: () => void;
  onSuccess: (updatedTeam: Team) => void; // ← 성공 시 상위에 알림
  onDeleteClick: () => void;
}

const EditTeam: React.FC<EditTeamProps> = ({
  isOpen,
  team,
  onClose,
  onSuccess,
  onDeleteClick,
}) => {

  const [nameInput, setNameInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);


  // 모달이 열릴 때마다 현재 이름으로 초기화
  useEffect(() => {
    if (isOpen) {
      setNameInput(team.name);
      setErrorMessage(null);
    }
  }, [isOpen, team]);


  const handleSubmit = useCallback(async () => {
    // 1️⃣ 클라이언트 유효성 검사
    setErrorMessage(null);
    const name = nameInput.trim();

    if (name.length === 0) {
      setErrorMessage("팀 이름을 입력해주세요.");
      return;
    }

    if (name.length > 25) {
      setErrorMessage("팀 이름은 25자 이내여야 합니다.");
      return;
    }

    if (name === team.name) {
      setErrorMessage("기존 이름과 동일합니다.");
      return;
    }

    // 2️⃣ 서버 요청 (모달 안에서 직접!)
    setIsSubmitting(true);
    // try {
    //   console.log(`[팀 이름 수정] 새 이름: ${name}`);

    //   // 🎯 여기서 직접 API 호출
    //   const updatedTeam = await apiController.patch<Team>(
    //     `/teams/${team.teamKey}`,
    //     { name: name }
    //   );
    //   // ✅ 성공
    //   // toast.success('팀 이름이 변경되었습니다.');
    //   onSuccess(updatedTeam); // 상위에 알려서 상태 업데이트
    //   onClose(); // 모달 닫기

    // } catch (error) {
    //   // ❌ 실패
    //   const err = error as Error;

    //   // 3️⃣ 에러 처리
    //   if (err.message.includes('이미')) {
    //     setErrorMessage("이미 사용 중인 팀 이름입니다.");
    //   } else if (err.message.includes('글자수') || err.message.includes('25자')) {
    //     setErrorMessage("팀 이름은 25자 이내여야 합니다.");
    //   } else if (err.message.includes('권한')) {
    //     setErrorMessage("팀 이름을 수정할 권한이 없습니다.");
    //   } else {
    //     setErrorMessage(err.message || "팀 이름 변경에 실패했습니다.");
    //   }

    //   console.error('[팀 이름 수정 실패]', err);

    // } finally {
    //   setIsSubmitting(false);
    // }
    try {
      console.log(`[팀 이름 수정] 새 이름: ${name}`);


      // 🎯 더미: 네트워크 지연 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 🎯 더미: 서버 응답 시뮬레이션
      // 특정 조건에서 에러 발생시키기

      // 테스트 케이스 1: 중복된 이름 (예: "테스트팀"이라고 입력하면 중복 에러)
      if (name === "테스트팀") {
        throw new Error("이미 사용 중인 팀 이름입니다.");
      }

      // 테스트 케이스 2: 권한 없음 (예: "권한없음"이라고 입력하면 권한 에러)
      if (name === "권한없음") {
        throw new Error("팀 이름을 수정할 권한이 없습니다.");
      }

      // 테스트 케이스 3: 성공 - 업데이트된 팀 객체 반환
      const updatedTeam: Team = {
        ...team,
        name: name,
      };

      console.log('✅ [더미] 팀 이름 수정 성공:', updatedTeam);

      // ✅ 성공
      // toast.success('팀 이름이 변경되었습니다.');
      onSuccess(updatedTeam); // 상위에 알려서 상태 업데이트
      onClose(); // 모달 닫기

    } catch (error) {
      // ❌ 실패
      const err = error as Error;

      // 3️⃣ 에러 처리
      if (err.message.includes('이미')) {
        setErrorMessage("이미 사용 중인 팀 이름입니다.");
      } else if (err.message.includes('글자수') || err.message.includes('25자')) {
        setErrorMessage("팀 이름은 25자 이내여야 합니다.");
      } else if (err.message.includes('권한')) {
        setErrorMessage("팀 이름을 수정할 권한이 없습니다.");
      } else {
        setErrorMessage(err.message || "팀 이름 변경에 실패했습니다.");
      }

      console.error('[팀 이름 수정 실패]', err);

    } finally {
      setIsSubmitting(false);
    }

  }, [nameInput, team, onSuccess, onClose]);

  const handleEnterPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
      handleSubmit();
    }
  }, [handleSubmit]);



  return (
    <ModalSmall isOpen={isOpen} onClose={onClose} title="팀 정보 수정">
      <div className='flex w-full flex-col items-center justify-between gap-4 p-2.5'>
        {/* 인풋 영역 */}
        <div className='flex w-full text-my-black items-start justify-between gap-4'>
          <div className="flex-shrink-0 pt-2 text-lg font-medium w-24">
            팀 이름
          </div>
          <div className="flex flex-col flex-grow justify-start gap-2">
            <InputBox
              placeholder="팀 이름을 입력하세요"
              className="w-full"
              value={nameInput}
              onChange={(e) => {setNameInput(e.target.value); setErrorMessage("")}}
              onKeyDown={handleEnterPress}
              disabled={isSubmitting}
              maxLength={25}
              required
            />
            <div className="text-xs text-gray-500">
              {nameInput.length}/25
            </div>
            {errorMessage && (
              <div className="text-sm text-red-500 font-medium ">
                * {errorMessage}
              </div>
            )}
          </div>
        </div>


        <div className='flex w-full justify-end items-center gap-4'>
          <button
            onClick={onDeleteClick}
            className="px-4 py-2 text-sm font-medium text-gray-500  hover:text-my-border transition-colors"
          >
            팀 삭제
          </button>
          <FilledButton
            label="저장하기"
            onClick={handleSubmit}
            disabled={isSubmitting}
          />
        </div>
      </div>
    </ModalSmall>
  );
}


export default EditTeam;