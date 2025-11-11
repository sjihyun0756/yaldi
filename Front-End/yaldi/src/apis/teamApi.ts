import { apiController } from "./apiController";
import type { AxiosError } from 'axios';
import type { InvitationReaction, Invitations, SearchForInvitationItem, Team, TeamMember } from "../types/teams";

// 에러 응답 타입
interface ApiErrorResponse {
  message: string;
  code?: string;
}

// 팀 목록 요청 함수
export const getTeamList = async (page?: number): Promise<Team[]> => {
  try {
    const { data } = await apiController<Team[]>({
      url: '/api/v1/team',
      method: 'get',
      params: {
        pageable: page,
      },
    });
    return data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 목록을 불러오는데 실패했습니다.');
  }
};

// 팀 생성 요청 함수
export const createTeam = async (name: string): Promise<Team> => {
  try {
    const response = await apiController<Team>({
      url: '/api/v1/teams',
      method: 'post',
      data: {
        name
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 생성에 실패했습니다.');
  }
};

// 팀 상세정보 요청 함수
export const getTeamDetail = async (teamKey: number): Promise<Team> => {
  try {
    const response = await apiController<Team>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}`,
      method: 'get',
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 정보를 불러오는데 실패했습니다.');
  }
};

// 팀 정보 수정 요청 함수
export const updateTeamName = async (teamKey: number, name: string): Promise<Team> => {
  try {
    const response = await apiController<Team>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}`,
      method: 'patch',
      data: {
        name
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 이름 수정에 실패했습니다.');
  }
};

// 팀 삭제 함수
export const deleteTeam = async (teamKey: number): Promise<void> => {
  try {
    await apiController({
      url: `/api/v1/teams/${teamKey}`,
      method: 'delete',
    });
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 삭제에 실패했습니다.');
  }
};

// 초대 대기 중인 멤버 목록 조회
export const getInvitePendingList = async (teamKey: number): Promise<Invitations[]> => {
  try {
    const response = await apiController<Invitations[]>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/invitations/pending`,
      method: 'get',
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '초대 목록을 불러오는데 실패했습니다.');
  }
};

// 팀원 초대 요청
export const inviteTeamMember = async (teamKey: number, targetUserKey: number): Promise<Invitations> => {
  try {
    const response = await apiController<Invitations>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/invite`,
      method: 'post', // ✅ 'pose' → 'post' 오타 수정
      data: {
        targetUserKey
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀원 초대에 실패했습니다.');
  }
};

// 팀원 초대 전 검색
export const searchUserForInvitation = async (teamKey: number, keyword: string): Promise<SearchForInvitationItem[]> => {
  try {
    const response = await apiController<SearchForInvitationItem[]>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/invite/search`,
      method: 'get',
      params: {
        keyword
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '사용자 검색에 실패했습니다.');
  }
};

// 팀원 목록 조회
export const getTeamMemberList = async (teamKey: number, pageable: number = 0): Promise<TeamMember[]> => {
  try {
    const response = await apiController<TeamMember[]>({ // ✅ 타입 추가
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/members`,
      method: 'get',
      params: {
        pageable,
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀원 목록을 불러오는데 실패했습니다.');
  }
};

// 팀원 방출
export const deleteTeamMember = async (teamKey: number, targetUserKey: number): Promise<void> => {
  try {
    await apiController({ // ✅ response.data 제거 (void이므로)
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/members/${encodeURIComponent(targetUserKey)}`,
      method: 'delete',
    });
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀원 방출에 실패했습니다.');
  }
};

// 팀 떠나기
export const leaveTeam = async (teamKey: number): Promise<void> => {
  try {
    await apiController<void>({ // ✅ response.data 제거, return 제거
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/members/me`,
      method: 'delete',
    });
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '팀 나가기에 실패했습니다.');
  }
};

// 권한 위임
export const updateTeamOwner = async (teamKey: number, newOwnerUserKey: number): Promise<Team> => {
  try {
    const response = await apiController<Team>({
      url: `/api/v1/teams/${encodeURIComponent(teamKey)}/owner`,
      method: 'patch',
      data: {
        newOwnerUserKey,
      }
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '권한 위임에 실패했습니다.');
  }
};

// 초대 취소 (오너만)
export const cancelInvitation = async (invitationKey: number): Promise<void> => {
  try {
    await apiController({ // ✅ 타입 추가, response.data 제거
      url: `/api/v1/teams/invitations/${encodeURIComponent(invitationKey)}`,
      method: 'delete',
    });
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '초대 취소에 실패했습니다.');
  }
};

// 초대 수락
export const acceptInvitation = async (invitationKey: number): Promise<InvitationReaction> => {
  try {
    const response = await apiController<InvitationReaction>({
      url: `/api/v1/teams/invitations/${encodeURIComponent(invitationKey)}/accept`,
      method: 'post',
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '초대 수락에 실패했습니다.');
  }
};

// 초대 거절
export const rejectInvitation = async (invitationKey: number): Promise<InvitationReaction> => {
  try {
    const response = await apiController<InvitationReaction>({
      url: `/api/v1/teams/invitations/${encodeURIComponent(invitationKey)}/reject`,
      method: 'post',
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '초대 거절에 실패했습니다.');
  }
};

// 내가 오너인 팀 목록 조회
export const getOwnedTeam = async (): Promise<Team[]> => {
  try {
    const response = await apiController<Team[]>({
      url: `/api/v1/teams/owned`,
      method: 'get',
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    throw new Error(axiosError.response?.data?.message || '오너 팀 목록을 불러오는데 실패했습니다.');
  }
};