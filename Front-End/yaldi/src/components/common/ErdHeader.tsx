import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import YaldiLogo from '../../assets/images/yaldi-logo.svg?react';
import EditIcon from '../../assets/icons/edit_icon.svg?react';
import CheckIcon from '../../assets/icons/check_icon.svg?react';
import SettingIcon from '../../assets/icons/setting_icon.svg?react';
import NotificationIcon from '../../assets/icons/notification_icon.svg?react';
import MyPageIcon from '../../assets/icons/my_page_icon.svg?react';
import LogoutIcon from '../../assets/icons/logout_icon.svg?react';
import { useAuthStore } from '../../stores/authStore';
import { theme } from '../../styles/theme';
import FilledButton from './FilledButton';
import LinedButton from './LinedButton';
import InputBox from './InputBox';

// 모든 표준 HTML div 속성을 상속받도록 정의
interface ErdHeaderProps extends React.ComponentPropsWithoutRef<'div'> {
<<<<<<< HEAD
  // 알림 창의 열림/닫힘 상태를 토글하는 함수 (상위 컴포넌트에서 제어, optional)
  onToggleNotifications?: () => void;
  hasUnreadNotifications?: boolean;
=======
  // 페이지 이동 함수 (타겟 페이지를 인자로 받음)
  onNavigate: (target: '/' | '/mypage' | '/login') => void;
  // 알림 창의 열림/닫힘 상태를 토글하는 함수 (상위 컴포넌트에서 제어)
  onToggleNotifications: () => void;
  onLogout: () => void; // 로그아웃 전용 함수 추가
  hasUnreadNotifications: boolean;
>>>>>>> 2398dbe981bbc36ebb17e2269d1a3e27300b4521
}

const ErdHeader: React.FC<ErdHeaderProps> = ({
  onToggleNotifications,
  hasUnreadNotifications = false,
  className = '',
  ...rest
}) => {
  const navigate = useNavigate();
  const {
    currentMode,
    projectName,
    collaborators,
    setCurrentMode,
    setProjectName,
    logout,
  } = useAuthStore();
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);
  const [editedProjectName, setEditedProjectName] = useState(projectName);

  // projectName이 변경될 때 editedProjectName 동기화
  useEffect(() => {
    setEditedProjectName(projectName);
  }, [projectName]);

  const handleModeChange = (mode: 'ver' | 'erd' | 'datamodel') => {
    setCurrentMode(mode);
    // 모드에 따라 해당 페이지로 이동
    if (mode === 'datamodel') {
      navigate('/datamodel');
    } else if (mode === 'erd') {
      navigate('/workspace');
    } else if (mode === 'ver') {
      navigate('/version');
    }
  };

  const handleNavigateToMain = () => {
    navigate('/');
  };

  const handleNavigateToMyPage = () => {
    navigate('/mypage');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleToggleNotificationsClick = () => {
    if (onToggleNotifications) {
      onToggleNotifications();
    } else {
      // 기본 동작: 콘솔 로그 (나중에 알림 모달 구현 시 수정 가능)
      console.log('알림 버튼 클릭');
    }
  };

  const handleProjectNameEdit = () => {
    if (isEditingProjectName) {
      setProjectName(editedProjectName);
    }
    setIsEditingProjectName(!isEditingProjectName);
  };

  const handleProjectNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedProjectName(e.target.value);
  };

  const handleProjectNameKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Enter') {
      handleProjectNameEdit();
    } else if (e.key === 'Escape') {
      setEditedProjectName(projectName);
      setIsEditingProjectName(false);
    }
  };

  // 사용자 이름의 첫 글자 추출
  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  // 아바타 배경색 클래스 매핑
  const getAvatarBgClass = (avatarColor?: string) => {
    const colorMap: Record<string, string> = {
      user1: `bg-${theme.myBlue}`,
      user2: `bg-${theme.user2}`,
      user3: `bg-${theme.user3}`,
      user4: `bg-${theme.user4}`,
      user5: `bg-${theme.user5}`,
      user6: `bg-${theme.user6}`,
      user7: `bg-${theme.user7}`,
      user8: `bg-${theme.user8}`,
    };
    return avatarColor && colorMap[avatarColor]
      ? colorMap[avatarColor]
      : `bg-${theme.user2}`;
  };

  return (
    <div
      className={`sticky top-0 z-40 self-stretch h-[70px] min-w-96 px-6 flex items-center justify-center bg-my-white border-b border-my-border ${className}`}
      {...rest}
    >
      <div className="flex w-full max-w-[1392px] justify-between">
        {/* 왼쪽: 로고, 프로젝트 제목, 편집 버튼, 네비게이션 버튼 */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleNavigateToMain}
            className="flex items-center focus:outline-none transition-opacity hover:opacity-70"
            aria-label="메인 페이지"
          >
            <YaldiLogo className="w-24 h-12" />
          </button>
          <div className="flex items-center gap-2">
            {isEditingProjectName ? (
              <InputBox
                value={editedProjectName}
                onChange={handleProjectNameChange}
                onKeyDown={handleProjectNameKeyDown}
                onBlur={handleProjectNameEdit}
                size="px-2 py-1 text-base"
                className="font-medium"
                autoFocus
              />
            ) : (
              <span className="text-my-black text-base font-medium font-pretendard">
                {projectName}
              </span>
            )}
          </div>
          <button
            onClick={handleProjectNameEdit}
            className={`p-1 focus:outline-none transition-opacity hover:opacity-70 ${
              isEditingProjectName ? `text-${theme.myBlue}` : 'text-gray-400'
            }`}
          >
            {isEditingProjectName ? (
              <CheckIcon className="w-6 h-6" />
            ) : (
              <EditIcon className="w-6 h-6" />
            )}
          </button>
          {/* 네비게이션 버튼 */}
          <div className="flex items-center gap-2 ml-2">
            {currentMode === 'ver' ? (
              <FilledButton
                label="Ver."
                onClick={() => handleModeChange('ver')}
                size="px-4 py-2 text-sm"
              />
            ) : (
              <LinedButton
                label="Ver."
                onClick={() => handleModeChange('ver')}
                size="px-4 py-2 text-sm"
              />
            )}
            {currentMode === 'erd' ? (
              <FilledButton
                label="ERD"
                onClick={() => handleModeChange('erd')}
                size="px-4 py-2 text-sm"
              />
            ) : (
              <LinedButton
                label="ERD"
                onClick={() => handleModeChange('erd')}
                size="px-4 py-2 text-sm"
              />
            )}
            {currentMode === 'datamodel' ? (
              <FilledButton
                label="Data Model"
                onClick={() => handleModeChange('datamodel')}
                size="px-4 py-2 text-sm"
              />
            ) : (
              <LinedButton
                label="Data Model"
                onClick={() => handleModeChange('datamodel')}
                size="px-4 py-2 text-sm"
              />
            )}
          </div>
        </div>

        {/* 오른쪽: 사용자 아바타 및 아이콘 */}
        <div className="flex items-center gap-4">
          {/* 사용자 아바타 */}
          <div className="flex items-center">
            {collaborators.map((collaborator, index) => (
              <div
                key={collaborator.id}
                className={`w-10 h-10 rounded-full ${getAvatarBgClass(
                  collaborator.avatarColor,
                )} flex items-center justify-center text-white text-base font-medium border-2 border-white relative ${
                  index > 0 ? '-ml-2' : ''
                }`}
                style={{ zIndex: 10 + index }}
              >
                {getInitial(collaborator.name)}
              </div>
            ))}
          </div>

          {/* 2. 오른쪽 버튼 그룹 */}
          <div className="inline-flex justify-center items-center gap-4">
            {/* 설정 버튼 */}
            <button
              onClick={() => {
                console.log('설정 버튼 클릭');
                // TODO: 설정 모달 열기 로직 구현
              }}
              className="p-1 text-my-black focus:outline-none transition-opacity hover:opacity-70"
              aria-label="설정"
            >
              <SettingIcon className="w-6 h-6 fill-current" />
            </button>

            {/* 알림 버튼 */}
            <button
              onClick={handleToggleNotificationsClick}
              className="relative p-1 text-my-black focus:outline-none transition-opacity hover:opacity-70"
              aria-label="알림 확인"
            >
              {/* 아이콘 크기 명시 및 텍스트 색상을 따르도록 설정 */}
              <NotificationIcon className="w-6 h-6 fill-current" />
              {/* 💡 알림 뱃지: 읽지 않은 알림이 있을 때만 표시 */}
              {hasUnreadNotifications && (
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white bg-red-500" />
              )}
            </button>

            {/* 마이 페이지 버튼 */}
            <button
<<<<<<< HEAD
              onClick={handleNavigateToMyPage}
=======
              onClick={() => onNavigate('/mypage')}
>>>>>>> 2398dbe981bbc36ebb17e2269d1a3e27300b4521
              className="p-1 text-my-black focus:outline-none transition-opacity hover:opacity-70"
              aria-label="마이 페이지"
            >
              <MyPageIcon className="w-6 h-6 fill-current" />
            </button>

            {/* 로그아웃 버튼 */}
            <button
              onClick={handleLogout}
              className="p-1 text-my-black focus:outline-none transition-opacity hover:opacity-70"
              aria-label="로그아웃"
            >
              <LogoutIcon className="w-6 h-6 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErdHeader;
