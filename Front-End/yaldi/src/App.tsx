import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/login/Login';
import SignUp from './pages/login/SignUp';
import LandingPage from './pages/landing/LandingPage';
import MyPage from './pages/MyPage';
import WorkSpacePage from './pages/workspace/WorkSpacePage';
import DataModelPage from './pages/datamodel/DataModelPage';
import VersionPage from './pages/version/VersionPage';
import TeamPage from './pages/TeamPage';

const App: React.FC = () => {
  useEffect(() => {
    const onDragStart = (e: DragEvent) => {
      e.preventDefault(); // 텍스트 드래그 시작 차단
    };

    const onDrop = (e: DragEvent) => {
      e.preventDefault(); // 드롭 차단
    };

    window.addEventListener('dragstart', onDragStart);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('drop', onDrop);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 페이지 (로그인 불필요) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/workspace" element={<WorkSpacePage />} />
        <Route path="/datamodel" element={<DataModelPage />} />
        <Route path="/version" element={<VersionPage />} />
        <Route path="/teampage/:teamKey" element={<TeamPage />} />
      </Routes>
    </BrowserRouter>
  );
};
export default App;
