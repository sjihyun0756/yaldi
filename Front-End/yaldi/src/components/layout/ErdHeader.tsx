import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import YaldiLogo from '../../assets/images/yaldi-logo.svg?react';
import EditIcon from '../../assets/icons/edit_icon.svg?react';
import SettingIcon from '../../assets/icons/setting_icon.svg?react';
import NotificationIcon from '../../assets/icons/notification_icon.svg?react';
import MyPageIcon from '../../assets/icons/my_page_icon.svg?react';
import LogoutIcon from '../../assets/icons/logout_icon.svg?react';
import FilledButton from '../common/FilledButton';
import InputBox from '../common/InputBox';

const ErdHeader = () => {
  const { projectName, setProjectName, setCurrentMode, collaborators, logout } =
    useAuthStore();
  const [isEditingProjectName, setIsEditingProjectName] = useState(false);
  const [editProjectName, setEditProjectName] = useState(projectName);

  const handleProjectNameSubmit = () => {
    setProjectName(editProjectName);
    setIsEditingProjectName(false);
  };

  const handleProjectNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleProjectNameSubmit();
    else if (e.key === 'Escape') {
      setEditProjectName(projectName);
      setIsEditingProjectName(false);
    }
  };

  // 접속중 유저 컬러 매핑
  const avatarColorMap: Record<string, string> = {
    user1: 'bg-blue',
    user2: 'bg-user2',
    user3: 'bg-user3',
    user4: 'bg-user4',
    user5: 'bg-user5',
    user6: 'bg-user6',
    user7: 'bg-user7',
    user8: 'bg-user8',
  };

  return (
    <header className="relative w-full bg-my-white border-b border-my-border pr-6 py-1 h-[60px] box-border flex flex-row items-center justify-between">
      <div className="flex items-center justify-between w-full">
        {/* -------------------- 좌측 섹션: 로고 + 프로젝트명 + 버튼들 -------------------- */}
        <div className="flex items-center gap-2 pl-6">
          {/* 로고 - 완전 왼쪽 끝 */}
          <YaldiLogo className="h-8" />

          {/* 프로젝트명 */}
          {isEditingProjectName ? (
            <InputBox
              type="text"
              value={editProjectName}
              onChange={(e) => setEditProjectName(e.target.value)}
              onBlur={handleProjectNameSubmit}
              onKeyDown={handleProjectNameKeyDown}
              size="px-2 py-1"
              autoFocus
            />
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-my-black font-medium text-base">
                {projectName}
              </span>
              <button
                onClick={() => setIsEditingProjectName(true)}
                className="p-1 hover:bg-light-blue rounded transition-colors"
              >
                <EditIcon className="w-4 h-4 text-my-black" />
              </button>
            </div>
          )}

          {/* Ver., ERD, Data Model 버튼들 */}
          <div className="flex items-center gap-2">
            {/* Ver. 버튼 */}
            <button
              onClick={() => setCurrentMode('ver')}
              className="min-w-[100px] px-4 py-2 rounded-lg font-semibold transition-colors bg-my-white border border-blue text-blue hover:bg-light-blue"
            >
              Ver.
            </button>

            {/* ERD 버튼 - FilledButton */}
            <FilledButton
              label="ERD"
              onClick={() => setCurrentMode('erd')}
              size="min-w-[100px] px-4 py-2"
            />

            {/* Data Model 버튼 */}
            <button
              onClick={() => setCurrentMode('datamodel')}
              className="min-w-[100px] px-4 py-2 rounded-lg font-semibold transition-colors bg-my-white border border-blue text-blue hover:bg-light-blue"
            >
              Data Model
            </button>
          </div>
        </div>

        {/* -------------------- 우측 섹션: 접속중 유저 + 아이콘 버튼 -------------------- */}
        <div className="flex items-center gap-4">
          {/* 접속중 유저 아바타들 */}
          <div className="flex items-center -space-x-2">
            {collaborators.slice(0, 3).map((user, index) => (
              <div
                key={user.id}
                title={user.name}
                style={{ zIndex: 3 - index }}
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  ${avatarColorMap[user.avatarColor || 'user2'] || 'bg-user2'}
                  border-2 border-my-white relative
                  ${index > 0 ? 'ml-[-8px]' : ''}
                `}
              >
                <span className="text-sm font-semibold text-my-white">
                  {user.name.slice(0, 1)}
                </span>
              </div>
            ))}
            {/* 접속자 수가 더 많으면 +n 표시 */}
            {collaborators.length > 3 && (
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-my-white flex items-center justify-center text-xs text-my-black font-medium ml-[-8px]">
                +{collaborators.length - 3}
              </div>
            )}
          </div>

          {/* 아이콘 버튼 그룹 */}
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-light-blue rounded transition-colors">
              <SettingIcon className="w-5 h-5 text-my-black" />
            </button>
            <button className="p-2 hover:bg-light-blue rounded transition-colors">
              <NotificationIcon className="w-5 h-5 text-my-black" />
            </button>
            <button className="p-2 hover:bg-light-blue rounded transition-colors">
              <MyPageIcon className="w-5 h-5 text-my-black" />
            </button>
            <button
              onClick={logout}
              className="p-2 hover:bg-light-blue rounded transition-colors"
            >
              <LogoutIcon className="w-5 h-5 text-my-black" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default ErdHeader;
