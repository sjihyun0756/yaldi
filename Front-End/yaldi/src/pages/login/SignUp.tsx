import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginVideo from '../../assets/video/login-video.mp4';
import { theme } from '../../styles/theme';
import ModalSmall from '../../components/common/ModalSmall';
import { apiController } from '../../apis/apiController';

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('yaldi@example.com');
  const [isNicknameDuplicate, setIsNicknameDuplicate] = useState(false);
  const [isNicknameTooLong, setIsNicknameTooLong] = useState(false);
  const [isEmailDuplicateModalOpen, setIsEmailDuplicateModalOpen] =
    useState(false);
  const [isNicknameEmptyModalOpen, setIsNicknameEmptyModalOpen] =
    useState(false);

  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // 길이 체크 - 10자 초과 시 입력 제한
    if (value.length > 10) {
      setIsNicknameTooLong(true);
      setIsNicknameDuplicate(false);
      return; // 10자 초과 입력 방지
    }

    setNickname(value);
    setIsNicknameTooLong(false);
  };

  // 닉네임 중복 체크 (디바운싱 적용)
  useEffect(() => {
    if (!nickname.trim() || nickname.length > 10) {
      setIsNicknameDuplicate(false);
      return;
    }

    const checkNicknameDuplicate = async () => {
      try {
        // TODO: 실제 API 호출로 변경
        // const response = await checkNicknameAPI(nickname);
        // setIsNicknameDuplicate(response.isDuplicate);

        // 임시: 중복 체크 시뮬레이션 (실제 API 연동 시 제거)
        await new Promise((resolve) => setTimeout(resolve, 500));
        const existingNicknames = ['admin', 'test', 'user', 'test123']; // 테스트용
        const isDuplicate = existingNicknames.includes(nickname.trim());
        setIsNicknameDuplicate(isDuplicate);
      } catch (error) {
        console.error('닉네임 중복 체크 실패:', error);
        setIsNicknameDuplicate(false);
      }
    };

    const timeoutId = setTimeout(() => {
      checkNicknameDuplicate();
    }, 500); // 500ms 디바운싱

    return () => clearTimeout(timeoutId);
  }, [nickname]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 닉네임이 비어있는지 확인
    if (!nickname.trim()) {
      setIsNicknameEmptyModalOpen(true);
      return;
    }

    if (isNicknameDuplicate || isNicknameTooLong) {
      return;
    }

    try {
      // TODO: 회원가입 API 호출
      await apiController({
        url: '/api/v1/users/me/nickname',
        method: 'patch',
      })
      // const response = await signupAPI({ nickname, email });

      // 임시: 이메일 중복 체크 시뮬레이션 (실제 API 연동 시 제거)
      // 같은 이메일로 다른 OAuth 계정이 이미 존재하는지 확인
      // const existingEmails = [
      //   'test@example.com',
      //   'existing@example.com',
      //   'yaldi@example.com',
      // ];
      // const isEmailExisting = existingEmails.includes(email);

      // if (isEmailExisting) {
      //   // 같은 이메일로 가입한 계정이 있으면 모달 표시
      //   setIsEmailDuplicateModalOpen(true);
      //   return;
      // }

      console.log('회원가입:', { nickname, email });
      // TODO: 정상 회원가입 처리

      // 회원가입 성공 시 마이페이지로 이동
      navigate('/mypage');
    } catch (error) {
      console.error('회원가입 실패:', error);
      // 에러에 따라 중복 또는 뭐 어쩌구 분기. 구현해.
    }
  };

  const handleModalConfirm = () => {
    setIsEmailDuplicateModalOpen(false);
    // TODO: 계정 통합 처리 로직
    console.log('계정 통합 처리');

    // 계정 통합 후 마이페이지로 이동
    navigate('/mypage');
  };

  return (
    <>
      {/* SignUp 페이지 전용 블러 강화 스타일 */}
      {(isEmailDuplicateModalOpen || isNicknameEmptyModalOpen) && (
        <style>{`
          div.fixed.inset-0.z-50.flex.items-center.justify-center {
            backdrop-filter: blur(12px) !important;
            -webkit-backdrop-filter: blur(12px) !important;
          }
        `}</style>
      )}
      <div className="flex h-screen w-full bg-loginleft">
        {/* 왼쪽 영역 - 영상 */}
        <div
          className="flex-1 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: theme.loginLeft }}
        >
          <video
            src={LoginVideo}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-contain"
          />
        </div>

        {/* 오른쪽 영역 - 회원가입 폼 */}
        <div className="flex-1 flex items-center justify-center bg-my-white">
          <div className="w-full max-w-md px-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 닉네임 입력 필드 */}
              <div className="space-y-2">
                <label
                  htmlFor="nickname"
                  className="block text-sm font-semibold text-my-black"
                >
                  닉네임
                </label>
                <input
                  id="nickname"
                  type="text"
                  value={nickname}
                  onChange={handleNicknameChange}
                  placeholder="닉네임을 입력해주세요."
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-1 transition-all duration-200 text-my-black placeholder:text-my-border ${
                    isNicknameDuplicate || isNicknameTooLong
                      ? 'border-blue focus:border-blue focus:ring-blue'
                      : 'border-my-border focus:border-blue focus:ring-blue'
                  }`}
                />
                {isNicknameDuplicate && (
                  <div className="text-sm text-my-black">
                    <span className="text-blue">*</span> 중복된 닉네임입니다.
                  </div>
                )}
                {isNicknameTooLong && (
                  <div className="text-sm text-my-black">
                    <span className="text-blue">*</span> 최대 10글자입니다.
                  </div>
                )}
              </div>

              {/* 이메일 입력 필드 */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-my-black"
                >
                  이메일
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  disabled
                  readOnly
                  className="w-full px-4 py-3 border border-my-border rounded-lg bg-ai-chat text-my-border cursor-not-allowed"
                />
              </div>

              {/* 확인 버튼 */}
              <button
                type="submit"
                className="w-full py-3 bg-blue text-my-white rounded-lg font-semibold hover:bg-opacity-90 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                확인
              </button>
            </form>
          </div>
        </div>

        {/* 이메일 중복 모달 */}
        <ModalSmall
          isOpen={isEmailDuplicateModalOpen}
          onClose={() => setIsEmailDuplicateModalOpen(false)}
          title="이메일 통합 안내"
        >
          <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-my-black text-center">
              이전에 같은 계정으로 가입한 계정이 있어
              <br />
              통합됩니다.
            </p>
            <button
              onClick={handleModalConfirm}
              className="px-8 py-3 bg-blue text-my-white rounded-lg font-semibold hover:bg-opacity-90 transition-all duration-200"
            >
              확인
            </button>
          </div>
        </ModalSmall>

        {/* 닉네임 미입력 모달 */}
        <ModalSmall
          isOpen={isNicknameEmptyModalOpen}
          onClose={() => setIsNicknameEmptyModalOpen(false)}
          title="입력 오류"
        >
          <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-my-black text-center">
              닉네임을 입력해주세요.
            </p>
            <button
              onClick={() => setIsNicknameEmptyModalOpen(false)}
              className="px-8 py-3 bg-blue text-my-white rounded-lg font-semibold hover:bg-opacity-90 transition-all duration-200"
            >
              확인
            </button>
          </div>
        </ModalSmall>
      </div>
    </>
  );
};

export default SignUp;
