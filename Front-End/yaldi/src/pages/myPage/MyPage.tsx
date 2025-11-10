// import React, { useEffect } from 'react';
import React, { useEffect, useState } from "react";
import EditIcon from '../../assets/icons/edit_icon.svg?react';
import AddIcon from '../../assets/icons/plus_icon.svg?react';
import ProjectCard from "../../components/common/ProjectCard";
import EditUserModal from "./EditUserModal";
import CreateTeamModal from '../team/CreateTeamModal';
import DeleteProjectModal from "../team/DeleteProject";
import type { Team, TeamProject } from "../../types/teams";
import type { PaginationInfo } from "../../types/pagination";
import type { user } from "../../types/auth";
import { useNavigate } from "react-router-dom";

interface TeamItemProps {
  team: Team; // 컴포넌트가 받을 속성 정의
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

  const navigate = useNavigate();

  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);
  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] = useState(false);


  const dummyUser: user = {
    "userKey": 9,
    "email": "choikk6333@gmail.com",
    "nickname": "갱밍9",
    "createdAt": new Date("2025-11-04T00:23:46.694705Z"),
    "updatedAt": new Date("2025-11-05T06:19:23.372479Z")
  }

  const dummyProjects: TeamProject[] = [
    {
      "projectKey": 1,
      "teamKey": 1,
      "name": "이커머스 플랫폼",
      "description": "쿠팡/11번가 스타일의 종합 쇼핑몰 플랫폼",
      "imageUrl": "https://example.com/images/ecommerce.png",
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": true,
      "projectMemberRole": "EDITOR"
    },
    {
      "projectKey": 2,
      "teamKey": 1,
      "name": "배달앱 백엔드",
      "description": "배달의민족 스타일 배달 주문 시스템",
      "imageUrl": "https://example.com/images/delivery-api.png",
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": true,
      "projectMemberRole": "ADMIN"
    },
    {
      "projectKey": 8,
      "teamKey": 1,
      "name": "테스트 프로젝트",
      "description": "",
      "imageUrl": null,
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": false,
      "projectMemberRole": "OWNER"
    },
    {
      "projectKey": 9,
      "teamKey": 1,
      "name": "테스트 프로젝트",
      "description": "",
      "imageUrl": null,
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": false,
      "projectMemberRole": null
    },
    {
      "projectKey": 10,
      "teamKey": 1,
      "name": "테스트 프로젝트",
      "description": "~~ 이것은 테스트 프로젝트 ~!~!  ₩1₩1",
      "imageUrl": null,
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": false,
      "projectMemberRole": null
    },
    {
      "projectKey": 11,
      "teamKey": 1,
      "name": "여객기 프로젝트",
      "description": "~~ 이것은 테스트 프로젝트 ~!~!  ₩1₩1",
      "imageUrl": "https://images.unsplash.com/photo-1762100491553-e5402d1528a7?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1287",
      "createdAt": new Date("2025-10-15T00:07:45.465534Z"),
      "updatedAt": new Date("2025-10-15T00:07:45.465534Z"),
      "isMember": false,
      "projectMemberRole": null
    }
  ]

  const dummyTeams: Team[] = [
    {
      "teamKey": 1,
      "ownedBy": 1,
      "name": "알파팀",
      "createdAt": new Date("2025-10-11T04:27:22.712011Z"),
      "updatedAt": new Date("2025-10-11T04:27:22.712011Z")
    },
    {
      "teamKey": 2,
      "ownedBy": 2,
      "name": "베타개발팀",
      "createdAt": new Date("2025-10-11T04:27:22.712011Z"),
      "updatedAt": new Date("2025-10-11T04:27:22.712011Z")
    }
  ]

  const dummyPagination: PaginationInfo = {
    "totalElements": 2,
    "currentPage": 0,
    "size": 15,
    "hasNext": false
  }


  useEffect(() => {
    setTeams(dummyTeams);
    setPagination(dummyPagination);
  }, []);

  const [user, setUser] = useState(dummyUser);
  const [teams, setTeams] = useState(dummyTeams);
  const [projects, setProjects] = useState(dummyProjects);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>(dummyPagination);


  const navigateTeamPage = (teamKey: number) => {
    console.log(`${teamKey} 팀 페이지로 이동`);
    navigate(`/teampage/${teamKey}`);
  }

  const navigateProjectPage = (projectKey: number) => {
    console.log(`${projectKey} 프로젝트 페이지로 이동`);
  }


  const onClickDeleteProject = (projectKey: number) => {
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

  const onCreateNewTeam = (newTeamName: string) => {
    console.log(`$${newTeamName} 팀을 생성함.`);

    // 요청
    const newTeam: Team = {
      "teamKey": 223234,
      "ownedBy": user.userKey,
      "name": newTeamName,
      "createdAt": new Date(),
      "updatedAt": new Date()
    };

    setTeams(prev => [...prev, newTeam]);
  };

  return (
    <div className="flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-7 gap-6 text-my-black">
      <EditUserModal isOpen={isEditUserModalOpen} onClose={() => setIsEditUserModalOpen(false)} onSuccess={(newName) => setUser(prev => ({ ...prev, ["nickname"]: newName }))} nickname={user.nickname} />
      <CreateTeamModal isOpen={isCreateTeamModalOpen} onClose={() => setIsCreateTeamModalOpen(false)} onCreate={onCreateNewTeam} />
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
            {user.nickname}
          </div>
          <div className="text-base">
            {user.email}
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
                  name={item.name}
                  updatedAt={item.updatedAt}
                  isOwner={item.projectMemberRole === "OWNER"}
                  onCardClick={() => navigateProjectPage(item.projectKey)}
                  onDeleteClick={() => onClickDeleteProject(item.projectKey)}
                />
              ))
            ) : (
              <div className="flex rounded-lg w-full p-2 text-gray-500">
                프로젝트가 없습니다
              </div>
            )}
            {pagination.hasNext && <button className="w-full justify-center">
              더보기
            </button>}

          </div>

        </div>
      </div>
    </div >
  );
};


export default MyPage;