import { useState } from 'react';
import FilledButton from './components/common/FilledButton';
import LinedButton from './components/common/LinedButton';
import ToggleButton from './components/common/ToggleButton';
import InputBox from './components/common/InputBox';
import DropDown from './components/common/DropDown';
import ErdHeader from './components/common/ErdHeader';
import MainHeader from './components/common/MainHeader';
import Notification from './components/common/Notification';
import Pagination from './components/common/Pagination';

function App() {
  const [isToggleOn, setIsToggleOn] = useState(false);
  const [isNotificationOpen, setsIsNotificationOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  type NotificationCode =
    | 'TEAM_INVITE'
    | 'VERSION_UPDATED'
    | 'TEAM_OWNER_CHANGED'
    | 'PROJECT_OWNER_CHANGED'
    | 'PROJECT_REMOVED'
    | 'PROJECT_ADD_MEMBER'
    | 'TEAM_MEMBER_REMOVED'
    | 'UNKNOWN';
  interface NotificationItem {
    id: string;
    type: NotificationCode;
    content: string;
  }

  const initialNotifications: NotificationItem[] = [
    { id: '1', type: 'TEAM_INVITE', content: '김은비(이)가 초대했습니다.' },
    {
      id: '2',
      type: 'VERSION_UPDATED',
      content: '자율PJT에 새로운 버전이 등록되었습니다.',
    },
    {
      id: '3',
      type: 'TEAM_OWNER_CHANGED',
      content: '자율 프로젝트의 관리자가 박수진으로 변경되었습니다.',
    },
    {
      id: '4',
      type: 'PROJECT_REMOVED',
      content: '특화 프로젝트(이)가 삭제되었습니다.',
    },
    {
      id: '5',
      type: 'PROJECT_ADD_MEMBER',
      content: '팀워크 프로젝트에 추가되었습니다.',
    },
  ];
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(
    initialNotifications.length > 0,
  );

  // 페이지 이동 함수
  const handleNavigate = (target: 'main' | 'my') => {
    // 💡 페이지 이동 시 검색어 초기화
    setSearchTerm('');

    console.log(
      `[네비게이션] ${target} 페이지로 이동합니다. (검색어 초기화 완료)`,
    );
    // 여기에 실제 라우터 이동 로직 (예: navigate(`/${target}`))이 들어갑니다.
  };

  return (
    <div>
      <ErdHeader
        onNavigate={(target: 'main' | 'my') => handleNavigate(target)}
        onToggleNotifications={() => {
          setsIsNotificationOpen((prev) => !prev);
          setHasUnreadNotifications(false);
        }}
        onLogout={() => console.log('로그아웃')}
        hasUnreadNotifications={hasUnreadNotifications}
      />
      <Notification
        isOpen={isNotificationOpen}
        onClose={() => setsIsNotificationOpen((prev) => !prev)}
        notifications={initialNotifications}
        onNotificationClick={() => {
          console.log('noti clicked');
        }}
      />
      <MainHeader
        searchTerm={searchTerm}
        onSearchChange={(term) => setSearchTerm(term)}
        onSearchSubmit={(term) => console.log(term, '검색하는 로직.')}
        onLogout={() => console.log('로그아웃')}
        onNavigate={(target: 'main' | 'my') => handleNavigate(target)}
        onToggleNotifications={() => {
          setsIsNotificationOpen((prev) => !prev);
          setHasUnreadNotifications(false);
        }}
        hasUnreadNotifications={hasUnreadNotifications}
      />

      <FilledButton label="button" onClick={() => console.log('버튼 클릭!')} />
      <FilledButton
        label="button"
        onClick={() => console.log('버튼 클릭!')}
        disabled={true}
      />
      <br />
      <LinedButton label="button" onClick={() => console.log('버튼 클릭!')} />
      <LinedButton
        label="button"
        onClick={() => console.log('버튼 클릭!')}
        disabled={true}
      />
      <br />
      <ToggleButton
        isOn={isToggleOn}
        onToggle={() => setIsToggleOn(!isToggleOn)}
      />
      <br />
      <InputBox placeholder="검색어를 입력하세요" />
      <br />
      <InputBox
        placeholder="작은 InputBox"
        size="px-[20px] py-[10px] w-[200px]"
      />
      <br />
      <InputBox
        placeholder="중간 InputBox"
        size="px-[20px] py-[10px] w-[300px]"
      />
      <br />
      <InputBox
        placeholder="큰 InputBox"
        size="px-[20px] py-[10px] w-[400px]"
      />
      <br />
      <InputBox
        placeholder="더 큰 InputBox"
        size="px-[20px] py-[10px] w-[500px]"
      />
      <br />
      <DropDown
        options={[
          { value: '1', label: '연지윤' },
          { value: '2', label: '김은비' },
          { value: '3', label: '김서원' },
          { value: '4', label: '황지현' },
          { value: '5', label: '최경민' },
          { value: '6', label: '김동하' },
        ]}
      />
      <br />
      <Pagination
        currentPage={currentPage}
        totalPages={10}
        onPageChange={(page) => {
          setCurrentPage(page);
          console.log(page, '페이지 변경!');
        }}
      />
    </div>
  );
}

export default App;
