import { useState } from 'react';
import './App.css';
import ModalSmall from './components/common/ModalSmall';
import ModalLarge from './components/common/ModalLarge';
import ProjectCard from './components/common/ProjectCard';
import MainHeader from './components/common/MainHeader';
import Notification from './components/common/Notification';

function App() {
  const [isAddMenberModalOpen, setIsAddMenberModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isNotificcationOpne, setsIsNotificationOpen] = useState(false);

  // Notification 컴포넌트에서 정의한 타입들을 재사용 (실제 프로젝트에서는 별도 파일에 정의)
  type NotificationCode = 'TEAM_INVITE'  | 'VERSION_UPDATED'  | 'TEAM_OWNER_CHANGED'  | 'PROJECT_OWNER_CHANGED'  | 'PROJECT_REMOVED'  | 'PROJECT_ADD_MEMBER'  | 'TEAM_MEMBER_REMOVED'  | 'UNKNOWN';
  interface NotificationItem {
    id: string;
    type: NotificationCode;
    content: string;
  }

  // 💡 더미 알림 데이터 정의
  const initialNotifications: NotificationItem[] = [
    { id: '1', type: 'TEAM_INVITE', content: '김은비가 초대했습니다.' },
    { id: '2', type: 'VERSION_UPDATED', content: '공통PJT에 새로운 버전이 등록되었습니다.' },
    { id: '3', type: 'TEAM_OWNER_CHANGED', content: '프로젝트X의 관리자가 박수진으로 변경되었습니다.' },
    { id: '4', type: 'PROJECT_REMOVED', content: '이슈관리시스템이 삭제되었습니다.' },
    { id: '5', type: 'PROJECT_ADD_MEMBER', content: '팀워크 프로젝트에 추가되었습니다.' },
  ];

  return (
    <>
      <MainHeader searchTerm='' onSearchChange={()=> console.log("onSearchChange")} onSearchSubmit={() => console.log("onSearchSubmit")} onLogout={() => console.log("로그아웃")} onNavigate={(target: 'main' | 'my') => console.log(target)} onToggleNotifications={() => setsIsNotificationOpen(prev => !prev)} />
      <button className="" onClick={() => setIsAddMenberModalOpen(true)}>add member</button>
      <button onClick={() => setIsShareModalOpen(true)}>share</button>
      <ModalSmall isOpen={isAddMenberModalOpen} onClose={() => setIsAddMenberModalOpen(false)} title="팀원 추가" children="작은 모달 내용" />
      <ModalLarge isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title="공유하기" children="큰 모달 내용" />
      <ProjectCard name='프로젝트이름이 길어지면 줄여주세요' updatedAt='2025-10-10 10:10:10' onCardClick={() => console.log("click")} />
      <Notification isOpen={isNotificcationOpne} onClose={() => setsIsNotificationOpen(prev => !prev)} notifications={initialNotifications} onNotificationClick={() => {console.log("noti clicked")}} />
    </>
  );
}

export default App;
