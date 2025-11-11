export interface Team {
  teamKey: number;
  ownedBy: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  userKey: number;
  isOwner: boolean;
  nickname?: string;
  email?: string;
  updatedAt?: Date;
  invitedAt?: Date;
}

export interface Invitations {
  invitationKey: number;
  teamKey: number;
  teamName: string;
  inviterUserKey: number;
  inviterNickname: string;
  invitedUserKey: number;
  invitedNickname: string;
  invitedEmail: string;
  status: string;
  createdAt: Date;
}

export interface InvitationReaction {
    invitationKey: number;
    teamKey: number;
    action: string;
    message: string;
  }

export interface SearchForInvitationItem {
  userKey: number;
  nickname: string;
  email: string;
  status: string;
}

export interface TeamProject {
  projectKey: number;
  teamKey: number;
  name: string;
  description?: string;
  imageUrl?: string | null;
  ownedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  isMember: boolean;
  projectMemberRole?: "OWNER" | "ADMIN" | "EDITOR" | null;
}

export interface ModalState {
  editTeam: boolean;
  deleteTeam: boolean;
  inviteMember: boolean;
  removeMember: { isOpen: boolean; userKey: number | null };
  transferOwnership: { isOpen: boolean; userKey: number | null };
  createProject: boolean;
  deleteProject: { isOpen: boolean; projectKey: number | null };
  memberOption: { isOpen: boolean; userKey: number | null };
  invitationOption: { isOpen: boolean; invitationKey: number | null };
}

// export type ModalDataMap = {
//   editTeam: boolean;
//   deleteTeam: boolean;
//   inviteMember: boolean;
//   removeMember: { isOpen: boolean; userKey: number | null };
//   transferOwnership: { isOpen: boolean; userKey: number | null };
//   createProject: boolean;
//   deleteProject: { isOpen: boolean; projectKey: number | null };
//   memberOption: { isOpen: boolean; userKey: number | null };
//   invitationOption: { isOpen: boolean; invitationKey: number | null };
// };


// export type ModalName = keyof ModalDataMap;


export interface CreateProjectData {
  name: string;
  description?: string;
  useAI: boolean;
  thumbnail?: File;
}

export interface PaginationInfo {
  currentPage: number;
  size: number;
  totalElements: number;
  hasNext: boolean;
}
