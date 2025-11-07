import React, { useEffect, useRef, useState } from "react";

import EditIcon from '../assets/icons/edit_icon.svg?react';
import AddIcon from '../assets/icons/plus_icon.svg?react';
import OwnerIcon from '../assets/icons/owner_icon.svg?react';
import MailIcon from '../assets/icons/mail_icon.svg?react';
import ProjectCard from "../components/common/ProjectCard";

import { type Team, type TeamProject, type TeamMember, type ModalState, type Invitations, type PaginationInfo } from "../types/teams";
import { type user } from "../types/auth"

import InviteMember from "./teamModals/InviteMember";
import DeleteProject from "./teamModals/DeleteProject";
import CreateProject from "./teamModals/CreateProject";
import EditTeam from "./teamModals/EditTeam";
import RemoveMember from "./teamModals/RemoveMember";
import TransferOwnership from "./teamModals/TransferOwnership";
import MemberOption from "./teamModals/MemberOption";
import InvitationOption from './teamModals/InvitationOption';
import DeleteTeam from './teamModals/DeleteTeam';
import { useParams } from "react-router-dom";

// import { useNavigate } from "react-router-dom";

interface MemberItemProps {
  member: TeamMember; // 컴포넌트가 받을 속성 정의
  isOwner: boolean;
  isMe: boolean;
  isOpenOption: boolean;
  onCloseOption: () => void;
  onClick: () => void;
  onRemove: (userKey: number) => void;
  onTransferOwnership: (userKey: number) => void;
}

const MemberItem: React.FC<MemberItemProps> = ({
  member,
  isOwner,
  isMe,
  isOpenOption,
  onCloseOption,
  onClick,
  onRemove,
  onTransferOwnership,
}) => {

  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        onClick={onClick}
        ref={buttonRef} // ✅ ref 연결
        className="relative flex rounded-lg w-full p-2 hover:bg-light-blue gap-1"
        disabled={isMe}
      >
        {member.nickname}
        {isMe && "(나)"}
        {isOwner && <OwnerIcon />}
      </button>
      <MemberOption isOpen={isOpenOption} member={member} onClose={onCloseOption} onRemove={onRemove}
        onTransferOwnership={onTransferOwnership} buttonRef={buttonRef} />
    </>
  );
}

interface InvitationItemProps {
  invitation: Invitations | null; // 컴포넌트가 받을 속성 정의
  isOpenOption: boolean;
  onCloseOption: () => void;
  onClick: () => void;
  onCancelInvite: (invitationKey: number) => void;
}

const InvitationItem: React.FC<InvitationItemProps> = ({
  invitation,
  isOpenOption,
  onCloseOption,
  onClick,
  onCancelInvite,
}) => {

  const buttonRef = useRef<HTMLButtonElement>(null);

  if (!invitation) return;

  return (
    <>
      <button
        onClick={onClick}
        ref={buttonRef} // ✅ ref 연결
        className="relative flex rounded-lg w-full p-2 hover:bg-light-blue gap-1"
      >
        {invitation.invitedNickname}
        <MailIcon />
      </button>
      <InvitationOption isOpen={isOpenOption} invitationKey={invitation.invitationKey} onClose={onCloseOption} onCancelInvite={onCancelInvite}
        buttonRef={buttonRef} />
    </>
  );
}



const TeamPage: React.FC = () => {

  // const navigate = useNavigate();
  const currentTeamKey = Number(useParams().teamKey);
  const dummyUser: user = {
    "userKey": 9,
    "email": "choikk6333@gmail.com",
    "nickname": "갱밍9",
    "createdAt": new Date("2025-11-04T00:23:46.694705Z"),
    "updatedAt": new Date("2025-11-05T06:19:23.372479Z")
  }

  const dummyTeam: Team = {
    "teamKey": currentTeamKey,
    "ownedBy": 9,
    "name": "지현이가만든팀~~",
    "createdAt": new Date("2025-11-05T06:36:51.926179Z"),
    "updatedAt": new Date("2025-11-05T06:36:51.926179Z")
  }

  const dummyMembers: TeamMember[] = [
    {
      "userKey": 2,
      "nickname": "지윤",
      "isOwner": false
    },
    {
      "userKey": 4,
      "nickname": "지윤2",
      "isOwner": false
    },
    {
      "userKey": 9,
      "nickname": "갱밍9",
      "isOwner": true
    },
    {
      "userKey": 5,
      "nickname": "정다현",
      "isOwner": false
    },
    {
      "userKey": 11,
      "nickname": "지효니",
      "isOwner": false
    }]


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

  const dummyInvitations: Invitations[] = [
    {
      "invitationKey": 20,
      "teamKey": 2,
      "teamName": "베타개발팀",
      "inviterUserKey": 2,
      "inviterNickname": "이서연",
      "invitedUserKey": 11,
      "invitedNickname": "지효니",
      "invitedEmail": "sjihyun0756@gmail.com",
      "status": "INVITE_SENT",
      "createdAt": new Date("2025-11-06T05:37:15.182052Z")
    },
    {
      "invitationKey": 29,
      "teamKey": 2,
      "teamName": "베타개발팀",
      "inviterUserKey": 2,
      "inviterNickname": "이서연",
      "invitedUserKey": 3,
      "invitedNickname": "박민수",
      "invitedEmail": "parkms@gmail.com",
      "status": "INVITE_SENT",
      "createdAt": new Date("2025-11-06T05:37:15.182052Z")
    }
  ];

  const dummyPagination: PaginationInfo = {
            "totalElements": 2,
            "currentPage": 0,
            "size": 15,
            "hasNext": false
        }

  useEffect(() => {
    setUser(dummyUser);
    setPagination(dummyPagination);
  }, []);

  const [modals, setModals] = useState<ModalState>({
    editTeam: false,
    deleteTeam: false,
    inviteMember: false,
    removeMember: { isOpen: false, userKey: null },
    transferOwnership: { isOpen: false, userKey: null },
    createProject: false,
    deleteProject: { isOpen: false, projectKey: null },
    memberOption: { isOpen: false, userKey: null },
    invitationOption: { isOpen: false, invitationKey: null },
  })


  useEffect(() => {
    // Get projects of Team 요청 및 projects 상태
    // Get Team Detail 요청 및 team 상태
    // Get Team Member List 요청 및 team 상태
    // Get Invitation List 요청 및 초대 상태..

  })

  const [user, setUser] = useState<user>(dummyUser);
  const [team, setTeam] = useState<Team>(dummyTeam);
  const [members, setMembers] = useState<TeamMember[]>(dummyMembers);
  const [invitations, setInvitations] = useState<Invitations[]>(dummyInvitations);
  const [projects, setProjects] = useState<TeamProject[]>(dummyProjects);
  const [pagination, setPagination] = useState<PaginationInfo>(dummyPagination);

  const isThisUserOwner = user.userKey === team.ownedBy;

  // 모달 열기/닫기 헬퍼 함수
  const openModal = (modalName: keyof ModalState,
    data?:
      | boolean
      | { isOpen: boolean; userKey: number }
      | { isOpen: boolean; projectKey: number }
      | { isOpen: boolean; invitationKey: number }

  ) => {
    setModals(prev => ({
      ...prev,
      [modalName]: data || true
    }));
  };

  const closeModal = (modalName: keyof ModalState) => {
    setModals(prev => ({
      ...prev,
      [modalName]: modalName === 'deleteProject'
        ? { isOpen: false, projectKey: null }
        : modalName === 'removeMember'
          ? { isOpen: false, userKey: null }
          : modalName === 'transferOwnership'
            ? { isOpen: false, userKey: null }
            : modalName === 'memberOption'
              ? { isOpen: false, userKey: null }
              : modalName === 'invitationOption'
                ? { isOpen: false, invitationKey: null }
                : false
    }));
  };

  const onClickEditTeam = () => {
    if (!isThisUserOwner) return;
    openModal("editTeam");
  }

  const handleEditTeamSuccess = (newTeam: Team) => {
    setTeam(newTeam);
    console.log("팀 이름 수정 완료");
  }

  const onClickInviteMember = () => {
    if (!isThisUserOwner) return;
    openModal("inviteMember");
  }

  // 초대 성공 콜백
  const handleMemberInvited = (newMember: TeamMember) => {
    console.log(`${newMember.nickname} 초대함`)
    setInvitations(prev => [...prev, {
      invitationKey: 123123,
      teamKey: team.teamKey,
      teamName: team.name,
      inviterNickname: user.nickname,
      inviterUserKey: user.userKey,
      invitedEmail: newMember.email || "",
      invitedNickname: newMember.nickname || "",
      invitedUserKey: newMember.userKey,
      status: "INVITE_SENT",
      createdAt: new Date(),
    }]);
  };

  const onClickMember = (userKey: number) => {
    if (!isThisUserOwner) return;
    openModal("memberOption", { isOpen: true, userKey: userKey });
  }

  const onClickRemoveMember = (userKey: number) => {
    if (!isThisUserOwner) return;
    console.log(`${userKey} 팀원을 제거할건가요?`);
    openModal("removeMember", { isOpen: true, userKey: userKey });
  }

  const handleConformRemove = (userKey: number | null) => {
    // userKey가지고 Expel Team member 요청
    if (!userKey) return;
    console.log(`${userKey} 내보내기`);
    setMembers(prev => prev.filter(m => m.userKey !== userKey));
  }

  const onClickTransferOwnership = (userKey: number) => {
    if (!isThisUserOwner) return;
    console.log(`${userKey} 에게 권한 넘길건가요?`);
    openModal("transferOwnership", { isOpen: true, userKey: userKey });
  }

  const handleConfirmTransferOwnership = (userKey: number | null) => {
    // userKey가지고 Update Team Owner 요청
    if (!userKey) return;
    console.log(`${userKey} 에게 권한 넘기기`);
    setTeam(prev => ({ ...prev, ["ownedBy"]: userKey }));
  }

  const onClickInvitation = (invitationKey: number) => {
    if (!isThisUserOwner) return;
    openModal("invitationOption", { isOpen: true, invitationKey: invitationKey });

  }

  const onClickCancleInvitation = (invitationKey: number) => {
    if (!isThisUserOwner) return;
    // 초대 취소 요청
    console.log(`${invitationKey}번 초대 취소함`);
    setInvitations(prev => prev.filter(i => i.invitationKey !== invitationKey));
  }

  const onClickDeleteProject = (projectKey: number) => {
    openModal("deleteProject", { isOpen: true, projectKey: projectKey });
  }

  const handleConfirmDeleteProject = (projectKey: number | null) => {
    if (!projectKey) {
      console.log("프로젝트 번호가 없어요.");
      return;
    }
    console.log(`${projectKey} 프로젝트 삭제`);
    // Delete Project 요청 및 projects 업데이트
    setProjects(prev => prev.filter(p => p.projectKey !== projectKey));
    closeModal("deleteProject");
  };

  const onClickCreateProject = () => {
    openModal("createProject");
  }

  const onClickDeleteTeam = () => {
    if (!isThisUserOwner) return;
    openModal("deleteTeam");
  }

  const handleConfirmDeleteTeam = () => {
    console.log(`${team.teamKey} 팀 삭제`);
    // navigate("/mypage");
    closeModal("deleteTeam");
    closeModal("editTeam");
  }

  const navigateProjectPage = (projectKey: number) => {
    console.log(`${projectKey} 프로젝트 페이지로 이동`);
    // navigate(`/project/${projectKey}`);
  }


  return (
    <div className="flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-7 gap-6 text-my-black">

      {/* 모달들 */}
      <InviteMember
        isOpen={modals.inviteMember}
        teamKey={dummyTeam.teamKey!}
        onClose={() => closeModal('inviteMember')}
        onSuccess={handleMemberInvited}
      />
      <DeleteProject
        projectKey={modals.deleteProject.projectKey}
        isOpen={modals.deleteProject.isOpen}
        onClose={() => closeModal('deleteProject')}
        onConfirm={handleConfirmDeleteProject}
      />
      <CreateProject
        userKey={dummyUser.userKey}
        teamMembers={members}
        isOpen={modals.createProject}
        onClose={() => closeModal('createProject')}
        onSubmit={() => console.log("제출합니다")}
      />
      <EditTeam
        isOpen={modals.editTeam}
        onClose={() => closeModal("editTeam")}
        team={team}
        onSuccess={handleEditTeamSuccess}
        onDeleteClick={onClickDeleteTeam}
      />
      <RemoveMember
        isOpen={modals.removeMember.isOpen}
        onClose={() => closeModal("removeMember")}
        userKey={modals.removeMember.userKey}
        onConfirm={handleConformRemove}
      />
      <TransferOwnership
        isOpen={modals.transferOwnership.isOpen}
        onClose={() => closeModal("transferOwnership")}
        userKey={modals.transferOwnership.userKey}
        onConfirm={handleConfirmTransferOwnership}
      />
      <DeleteTeam
        teamKey={team.teamKey}
        isOpen={modals.deleteTeam}
        onClose={() => closeModal("deleteTeam")}
        onConfirm={handleConfirmDeleteTeam}
      />

      {/* 상단 블럭 */}
      <div className="flex flex-col w-full p-2 border border-my-border rounded-xl">
        {/* 제목 */}
        <div className="flex w-full items-center p-2">
          <div className="w-auto text-2xl font-bold">
            {team.name}
          </div>
          {isThisUserOwner && <button
            onClick={onClickEditTeam}
          >
            <EditIcon />
          </button>}
        </div>
      </div>

      {/* 하단 구역 */}
      <div className="flex flex-col sm:flex-row w-full gap-5">

        {/* 왼쪽 블럭 */}
        <div className="flex flex-col w-full md:w-72  max-h-[667px] p-2 border border-my-border rounded-xl">
          {/* 제목 */}
          <div className="flex w-full items-center p-2 border-b border-my-border gap-2">
            <div className="w-auto text-xl font-bold">
              멤버
            </div>
            {isThisUserOwner && <button
              onClick={onClickInviteMember}
            >
              <AddIcon />
            </button>
            }
          </div>
          {/* 상세정보 */}
          <div className="pt-2 overflow-y-auto">
            {members.length > 0 ? (
              members.map((item) => (
                <MemberItem member={item} isOwner={team.ownedBy === item.userKey} onClick={() => onClickMember(item.userKey)} isOpenOption={modals.memberOption.isOpen && modals.memberOption.userKey === item.userKey
                } onCloseOption={() => closeModal("memberOption")} key={item.userKey} isMe={item.userKey === dummyUser.userKey} onRemove={onClickRemoveMember} onTransferOwnership={onClickTransferOwnership} />
              ))) : (
              <div className="flex rounded-lg w-full p-2 text-gray-500">
                멤버가 없습니다
              </div>
            )
            }
            {isThisUserOwner && invitations.map((item) => (
              // 초대 중인 사람 목록.
              <InvitationItem key={item.invitationKey} invitation={item} onClick={() => onClickInvitation(item.invitationKey)}
                isOpenOption={modals.invitationOption.isOpen && modals.invitationOption.invitationKey === item.invitationKey}
                onCloseOption={() => closeModal("invitationOption")} onCancelInvite={onClickCancleInvitation}
              />
            ))}
          </div>
        </div>

        {/* 오른쪽 블럭 */}
        <div className="flex flex-col w-full max-h-[667px] p-2 border border-my-border rounded-xl">
          {/* 제목 */}
          <div className="flex w-full items-center p-2 border-b border-my-border gap-2">
            <div className="w-auto text-xl font-bold">
              팀 프로젝트
            </div>
            <button
              onClick={onClickCreateProject}
            >
              <AddIcon />
            </button>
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


export default TeamPage;