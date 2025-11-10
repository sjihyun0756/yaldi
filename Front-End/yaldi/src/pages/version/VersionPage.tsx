import React, { useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';

const VersionPage: React.FC = () => {
  const { setCurrentMode } = useAuthStore();

  // 페이지 진입 시 version 모드로 설정
  useEffect(() => {
    setCurrentMode('ver');
  }, [setCurrentMode]);

  return (
    <div className="flex flex-col h-screen w-full">
      <div className="flex flex-1 overflow-hidden bg-my-white p-6">
        <h1 className="text-2xl font-bold text-my-black">Version</h1>
        {/* TODO: 버전 관련 콘텐츠 추가 */}
      </div>
    </div>
  );
};

export default VersionPage;
