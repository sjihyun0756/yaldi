import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ErdHeader from '../../components/common/ErdHeader';
import { useAuthStore } from '../../stores/authStore';

const DataModelPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout, setCurrentMode } = useAuthStore();
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);

  // 페이지 진입 시 datamodel 모드로 설정
  useEffect(() => {
    setCurrentMode('datamodel');
  }, [setCurrentMode]);

  const handleNavigate = (target: 'main' | 'my') => {
    if (target === 'main') {
      navigate('/');
    } else if (target === 'my') {
      navigate('/mypage');
    }
  };

  const handleToggleNotifications = () => {
    setHasUnreadNotifications(false);
    // TODO: 알림 모달 열기/닫기 로직 구현
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col h-screen w-full">
      <ErdHeader
        onNavigate={handleNavigate}
        onToggleNotifications={handleToggleNotifications}
        onLogout={handleLogout}
        hasUnreadNotifications={hasUnreadNotifications}
      />
      <div className="flex flex-1 overflow-hidden bg-my-white">
        {/* Data Model 메인 컨텐츠 영역 */}
        <div className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-my-black">Data Model</h1>
          {/* 여기에 Data Model 관련 컨텐츠 추가 */}
        </div>
      </div>
    </div>
  );
};

export default DataModelPage;
