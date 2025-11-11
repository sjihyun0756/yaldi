import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useNavigate,
} from 'react-router-dom';
import Login from './pages/login/Login';
import SignUp from './pages/login/SignUp';
import LandingPage from './pages/landing/LandingPage';
import MyPage from './pages/myPage/MyPage';
import TeamPage from './pages/team/TeamPage';
import WorkSpacePage from './pages/workspace/WorkSpacePage';
import MainHeader from './components/common/MainHeader';
import Notification from './components/common/Notification';
import { type NotificationItem } from './components/common/Notification';
import ErdHeader from './components/common/ErdHeader';
import DataModelDetailPage from './pages/dataModel/DataModelDetailPage';
import DataModelListPage from './pages/dataModel/DataModelListPage';
import VersionListPage from './pages/version/VersionListPage';
import VersionDetailPage from './pages/version/VersionDetailPage';
import SearchRestultsPage from './pages/search/SearchPage';

const dummyNotifications: NotificationItem[] = [
  {
    id: 'noti-101',
    type: 'TEAM_INVITE',
    content: '박수진',
    readAt: undefined,
  },
  {
    id: 'noti-102',
    type: 'PROJECT_OWNER_CHANGED',
    content: '공통PJT, 이지은',
    readAt: '2025-11-06T14:30:00Z',
  },
  {
    id: 'noti-103',
    type: 'VERSION_UPDATED',
    content: '특화프로젝트',
    readAt: undefined,
  },
  {
    id: 'noti-104',
    type: 'PROJECT_ADD_MEMBER',
    content: '개인프로젝트',
    readAt: undefined,
  },
];

// 💡 최상위 라우팅 로직을 포함하는 메인 컴포넌트
const RootAppContent: React.FC = () => {
  // 1. 이제 useNavigate()는 BrowserRouter 컨텍스트 내에서 호출됩니다.
  const navigate = useNavigate();

  // // const [notifications, setNotifications] = useState<NotificationItem[]>(dummyNotifications);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // 로그인 상태는 Context에서 관리되지만, 여기서는 임시 상태로 관리
  // const [isAuthenticated, setIsAuthenticated] = useState(true);

  // // hasUnreadNotifications는 useMemo로 계산 (필요한 경우)
  const hasUnreadNotifications = useMemo(
    () => dummyNotifications.some((n) => !n.readAt),
    [],
  );

  useEffect(() => {
    const onDragStart = (e: DragEvent) => {
      e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
    };

    window.addEventListener('dragstart', onDragStart);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('drop', onDrop);
    };
  }, []);

  // // 페이지 이동 함수 (타겟 경로를 문자열로 받음)
  const handleNavigate = useCallback(
    (target: string) => {
      // 검색어 초기화 로직 (다른 페이지로 이동 시)
      setIsNotificationOpen(false); // 페이지 이동 시 알림창 닫기

      //   // 라우팅 실행
      navigate(target);
    },
    [navigate],
  );

  const handleToggleNotifications = useCallback(() => {
    setIsNotificationOpen((prev) => !prev);
    // 알림창 열림/닫힘 시 상태 업데이트 로직이 필요하면 여기에 추가
  }, []);

  const handleLogout = useCallback(() => {
    // setIsAuthenticated(false);
    handleNavigate('/login');
    console.log('로그아웃 로직 실행');
  }, [handleNavigate]);

  // // 알림 클릭 핸들러 (Notification 컴포넌트에 전달)
  const handleNotificationClick = useCallback((id: string) => {
    // 여기에 알림 읽음 처리 및 관련 페이지 이동 로직 추가
    console.log(`알림 ${id} 클릭됨`);
  }, []);

  // 💡 메인 헤더 레이아웃
  const LayoutWithMainHeader = () => {
    // const commonProps = {
    //   onToggleNotifications: handleToggleNotifications,
    //   onNavigate: (target: string) => handleNavigate(target), // 타입을 string으로 통일
    //   onLogout: handleLogout,
    //   hasUnreadNotifications: hasUnreadNotifications,
    // };

    return (
      <div className="flex flex-col min-h-screen">
        <MainHeader />
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    );
  };

  // 💡 ERD 헤더 레이아웃 (검색 기능이 없는 버전 가정)
  const LayoutWithErdHeader = () => {
    const commonProps = {
      onLogout: handleLogout,
      onToggleNotifications: handleToggleNotifications,
      onNavigate: handleNavigate,
      hasUnreadNotifications: hasUnreadNotifications,
    };

    return (
      <div className="flex flex-col min-h-screen">
        <ErdHeader
          {...commonProps}
          // isAuthenticated={isAuthenticated}
          // onLogin={handleLogin}
        />
        <Notification
          isOpen={isNotificationOpen}
          onClose={handleToggleNotifications}
          notifications={dummyNotifications}
          onNotificationClick={handleNotificationClick}
        />
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    );
  };

  return (
    // 2. createBrowserRouter 대신 <Routes>를 사용합니다.
    <Routes>
      {/* 3. 헤더가 없는 독립 경로 */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      {/* 4. MainHeader를 사용하는 경로 그룹 */}
      <Route element={<LayoutWithMainHeader />}>
        <Route index element={<LandingPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/teampage/:teamKey" element={<TeamPage />} />
        <Route path="/search" element={<SearchRestultsPage />} />
      </Route>

      {/* 5. ErdHeader를 사용하는 특수 경로 그룹 (예: 캔버스 편집기) */}
      <Route element={<LayoutWithErdHeader />}>
        <Route
          path="/project/:projectKey/data-model"
          element={<DataModelListPage />}
        />
        <Route
          path="/project/:projectKey/data-model/:dataModelKey"
          element={<DataModelDetailPage />}
        />
        <Route
          path="/project/:projectKey/workspace"
          element={<WorkSpacePage />}
        />
        <Route
          path="/project/:projectKey/version"
          element={<VersionListPage />}
        />
        <Route
          path="/project/:projectKey/version/:versionKey"
          element={<VersionDetailPage />}
        />
        <Route
          path="/project/:projectKey/data-model"
          element={<DataModelListPage />}
        />
        <Route
          path="/project/:projectKey/data-model/:dataModelKey"
          element={<DataModelDetailPage />}
        />
      </Route>

      {/* { path: "*", element: <NotFoundPage /> }, */}
    </Routes>
  );
};

// 3. 최상위 App 컴포넌트는 BrowserRouter만 제공합니다.
const App: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<div>Loading...</div>}>
      <RootAppContent />
    </Suspense>
  </BrowserRouter>
);

export default App;

