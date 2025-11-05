// import React, { useEffect } from 'react';
import React, { useState } from "react";
import EditIcon from '../assets/icons/edit_icon.svg?react';
import AddIcon from '../assets/icons/plus_icon.svg?react';
import ProjectCard from "../components/common/ProjectCard";
import EditUserModal from "./myPageModals/EditUserModal";
import CreateTeamModal from './teamPageModals/CreateTeamModal';
import DeleteProjectModal from "./teamPageModals/DeleteProjectModal";

interface team {
  teamKey: number;
  // ownedBy: number;
  name: string;
  // createdAt: string;
  // updatedAt: string;
  // deletedAt: string;
}

interface project {
  projectKey: number;
  // teamKey: number;
  name: string;
  // description: string;
  imageUrl?: string;
  // createdAt: string;
  updatedAt: string;
  // deletedAt: string;
  role: "OWNER" | "EDITOR" | "ADMIN";
}

interface user {
  nickname: string;
  email: string;
  teams: team[];
  projects: project[];
}


interface TeamItemProps {
  team: team; // 컴포넌트가 받을 속성 정의
  onClick: () => void;
}

const TeamItem: React.FC<TeamItemProps> = ({ team, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex rounded-lg w-full p-2 hover:bg-light-blue">
      {team.name}
    </button>
  );
}


const MyPage: React.FC = () => {

  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);
  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] = useState(false);

  const dummyUser: user = {
    nickname: "이알디",
    email: "erd@yaldi.com",
    teams: [
      {
        teamKey: 1,
        name: '공통pjt',
      },
      {
        teamKey: 2,
        name: '특화pjt',
      },
      {
        teamKey: 3,
        name: '자율pjt',
      },
    ],
    projects: [
      {
        projectKey: 1,
        name: '공통프로젝트',
        updatedAt: '2025-10-10 10:10:10',
        role: "OWNER",
      },
      {
        projectKey: 2,
        name: '특화프로젝트',
        updatedAt: '2025-10-10 10:10:10',
        role: "EDITOR",
      },
      {
        projectKey: 3,
        name: '자율프로젝트',
        updatedAt: '2025-10-10 10:10:10',
        role: "EDITOR",
      },
      {
        projectKey: 4,
        name: '개인프로젝트',
        updatedAt: '2025-10-10 10:10:10',
        role: "OWNER",
      },

    ]
  }

  const [nickname, setNickname] = useState(dummyUser.nickname);
  const teams = dummyUser.teams;
  const [projects, setProjects] = useState(dummyUser.projects);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);


  const navigateTeamPage = (teamKey: number) => {
    console.log(`${teamKey} 팀 페이지로 이동`);
  }

  const navigateProjectPage = (projectKey: number) => {
    console.log(`${projectKey} 프로젝트 페이지로 이동`);
  }


const onClickDelete = (projectKey: number) => {
  setSelectedProject(projectKey);
  setIsDeleteProjectModalOpen(true);
}

  // 💡 1. 삭제 로직 구현: API 호출 및 상태 업데이트
  const handleDeleteProject = (projectId: number) => {

    // [2] API 요청 (예시)
    // deleteProjectApi(projectId)
    //     .then(() => {
    // [3] 요청 성공 시: 프로젝트 목록 상태에서 해당 항목 제거
    setProjects(prev => prev.filter(p => p.projectKey !== projectId));
    console.log(`프로젝트 ${projectId} 삭제 성공 및 목록 업데이트.`);
    setIsDeleteProjectModalOpen(false);
    setSelectedProject(null);
    //     })
    //     .catch(error => {
    //         console.error("삭제 실패:", error);
    //     });
  };

  return (
    <div className="flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-7 gap-6 text-my-black">
      <EditUserModal isOpen={isEditUserModalOpen} onClose={() => setIsEditUserModalOpen(false)} onSuccess={(newName) => setNickname(newName)} nickname={nickname} />
      <CreateTeamModal isOpen={isCreateTeamModalOpen} onClose={() => setIsCreateTeamModalOpen(false)} />
      <DeleteProjectModal isOpen={isDeleteProjectModalOpen} onClose={() => setIsDeleteProjectModalOpen(false)} projectKey={selectedProject} onConfirm={handleDeleteProject} />
      {/* 상단 블럭 */}
      <div className="flex flex-col w-full p-2 border border-my-border rounded-xl">
        {/* 제목 */}
        <div className="flex w-full items-center p-2 border-b border-my-border gap-2">
          <div className="w-auto text-xl font-bold">
            내 정보
          </div>
          <button
            onClick={() => setIsEditUserModalOpen((prev) => !prev)}
          >
            <EditIcon />
          </button>
        </div>
        {/* 상세정보 */}
        <div className="flex flex-col p-2">
          <div className="text-lg font-semibold">
            {nickname}
          </div>
          <div className="text-base">
            {dummyUser.email}
          </div>
        </div>
      </div>

      {/* 하단 구역 */}
      <div className="flex flex-col sm:flex-row w-full gap-5">

        {/* 왼쪽 블럭 */}
        <div className="flex flex-col w-full md:w-72  max-h-[667px] p-2 border border-my-border rounded-xl">
          {/* 제목 */}
          <div className="flex w-full items-center p-2 border-b border-my-border gap-2">
            <div className="w-auto text-xl font-bold">
              나의 팀
            </div>
            <button
              onClick={() => setIsCreateTeamModalOpen(true)}
            >
              <AddIcon />
            </button>
          </div>
          {/* 상세정보 */}
          <div className="pt-2 overflow-y-auto">
            {teams.length > 0 ? (
              teams.map((item) => (
                <TeamItem team={item} onClick={() => navigateTeamPage(item.teamKey)} key={item.teamKey} />
              ))) : (
              <div className="flex rounded-lg w-full p-2 text-gray-500">
                팀이 없습니다
              </div>
            )
            }
          </div>
        </div>

        {/* 오른쪽 블럭 */}
        <div className="flex flex-col w-full max-h-[667px] p-2 border border-my-border rounded-xl">
          {/* 제목 */}
          <div className="flex w-full items-center p-2 border-b border-my-border gap-2">
            <div className="w-auto text-xl font-bold">
              나의 프로젝트
            </div>
          </div>

          {/* 세부내용 */}
          <div className="flex flex-wrap w-full p-2 gap-3 overflow-y-auto">
            {projects.length > 0 ? (
              projects.map((item) => (
                <ProjectCard
                  key={item.projectKey}
                  projectKey={item.projectKey}
                  name={item.name}
                  updatedAt={item.updatedAt}
                  role={item.role}
                  onCardClick={() => navigateProjectPage(item.projectKey)}
                  onDeleteClick={onClickDelete}
                />
              ))
            ) : (
              <div className="flex rounded-lg w-full p-2 text-gray-500">
                프로젝트가 없습니다
              </div>
            )}
          </div>

        </div>
      </div>
    </div >
  );
};


export default MyPage;